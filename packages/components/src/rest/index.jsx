import { CountDown, Modal, Notify, RestDownLoad, Message } from '../index'
import { secretTools, securityConfig, cache, utils, eventBus } from "@amix/tools"
import config from '../../../framework/src/lib/config'
import { createApp } from 'vue'
import axios from 'axios'
import CircularJSON from 'circular-json'
import serviceContext from '../../../framework/serviceContext';
import { getComponentLangData } from '../../utils/lang'

const { mergeObjs, parseParam } = utils

axios.defaults.withCredentials = true
axios.defaults.headers['Content-Type'] = 'application/json;charset=utf-8'
axios.defaults.headers['X-SESSION-TOKEN'] = cache.getSessionId()
axios.defaults.transformResponse = (data, headers) => {
  try {
    if (isNumeric(data)) {
      return data
    }
    if (isValidJSON(data)) {
      return CircularJSON.parse(data)
    }
    return data
  } catch (err) {
    console.log(err)
  }
}

function isValidJSON(text) {
  try {
    CircularJSON.parse(text);
    return true;
  } catch (error) {
    return false;
  }
}

function isNumeric(str) {
  return /^\d+$/.test(str);
}
   /**为适配公用页面请求不同服务,在路由中添加context */

function getContextFromRouter(){
   const hash = window.location.hash
   let paramStr = ''
   let param = {}
   try {
     paramStr = decodeURIComponent(atob(hash.split('?')[1]))
     param = (paramStr && JSON.parse(paramStr)) || {}
     if(param.contextPath){
       return param.contextPath
     }
   } catch (e) {
    return ''
   }
}

let axiosInstance
let encryption
let behaviorAuditEnable
let pendingRequest = 0
export const initAxios = function(baseUrl, timeOut, headers, method, ) {
  encryption = config.encryption
  behaviorAuditEnable = config.behaviorAuditEnable
  axiosInstance = axios.create({
    method,
    baseURL: cache.getItem('baseUrl') || window.baseUrl,
    timeout: timeOut,
    headers: {
      'Content-Type': 'application/json;charset=utf-8'
    }
  })
  axiosInstance.interceptors.request.use(requestSuccess, requestErr)
  axiosInstance.interceptors.response.use(responseSuccess, responseErr)
}

const requestSuccess = (config) => {
 pendingRequest++
  if(config.data && config.data!='{}' && typeof(config.data)=='string' && config.data.indexOf('{')==0){
    let formKey='';
    try {
      formKey=JSON.parse(config.data)?.form;
      //以下3个请求(首页分组请求)响应过慢，排除掉，避免影响流程提交按钮的使用
      if(formKey=='workflow-ProjectCreditTaskList' || formKey=='workflow-ContractIssuedTaskList' || formKey=='workflow-ContractSignTaskList'){      
        pendingRequest--
      }
    } catch (error) {}
  } 
  config.headers['X-SESSION-TOKEN'] = cache.getSessionId()
  if (process.env.INJECT && process.env.INJECT.vueAppEnv) {
    config.headers['Tag'] = process.env.INJECT.vueAppEnv
  } else {
    //本地需要改成自己的本机名，和后端保持一致
    config.headers['Tag'] = 'test'
  }
  config.headers.Accept = 'text/plain, */*; q=0.01'
  if (!config.cache && config.method === 'get') {
    if (config.data && typeof config.data === 'object') {
      config.data._ = new Date().valueOf()
    }
  }
  if (config.method === 'get') {
    config.params = config.data
  }
  return config
}
const requestErr = (error) => {
  Message.error(error.message || 'Server error. Please try again.')
  return Promise.reject(error)
}
const responseSuccess = (response) => {
  pendingRequest--
 let timer = setTimeout(()=>{
    if(pendingRequest<=0){
      eventBus.emit('renderNavigation')
      eventBus.emit('ready')
    }
    timer&&clearTimeout(timer)

  },200)
 
  return response
}
const responseErr = (error) => {
  pendingRequest--
  let timer = setTimeout(()=>{
    if(pendingRequest===0){
      eventBus.emit('renderNavigation')
      eventBus.emit('ready')
    }
    timer&&clearTimeout(timer)
  },200)
  if (!error.response) {
    if (error.message.indexOf('timeout') !== -1) {
      Message.error('页面访问超时')
    } else {
      Message.error('网络异常')
    }
  }
  if(error.response&&error.response.status === 503){
    Modal.error({
      title:'服务不可用',
      content: '服务不可用，请联系管理员',
      onOk: () => {
        // window.location.reload()
      }
    })
    return Promise.reject()
  }
  if (error.response && error.response.headers['www-authenticate'] && error.response.status === 401) {
    authorityCheck(error.response.headers['www-authenticate'])
    // cache.clear();
    // window.location.reload();
    return Promise.reject(error.response.data || error.message || error.response.status)
  } else if (error.response && error.response.status === 408) {
    // 后端session超时时，需重新登录
    cache.clear()
    window.location.reload()
  } else {
    const isJson = checkAxiosJsonFormat(error.response)
    if (isJson) {
      return Promise.reject(CircularJSON.parse(error.response?.data) || error.message || error.response?.status)
    } else {
      return Promise.reject(error.response?.data || error.message || error.response?.status)
    }
  }
  return Promise.reject(error)
}


/**
 * 拼接上配置的基础路径，最终计算出一个可以直接访问的URL地址，
 * 是整个rest异步访问非常重要的一项基础功能
 * @param url
 * @returns {string}
 */
export const getRequestURL = (url, containSession,contextPath) => {
  let fullURL = url
  if (!url.startsWith('http')) {
    fullURL = `${(contextPath&&serviceContext(contextPath)||serviceContext())}${url}`.startsWith('http')?`${(contextPath&&serviceContext(contextPath)||serviceContext())}${url}`:`/${(contextPath&&serviceContext(contextPath)||serviceContext())}${url}`
  }
  if (containSession) {
    if (fullURL.indexOf('?') > 0) {
      fullURL = `${fullURL}&`
    } else {
      fullURL = `${fullURL}?`
    }
    let contextRoot = contextPath&&serviceContext(contextPath)||serviceContext()
    if(contextRoot.startsWith('http')){
      contextRoot=contextRoot.split('com/')[1]
    }
    fullURL = `${fullURL}X-SESSION-TOKEN=${cache.getSessionId()}&CONTEXT-ROOT=${encodeURIComponent('/'+contextRoot)}`

  }
  return fullURL
}

export const getLocationURL = (url) => {
  return `${location.protocol}//${location.host}${url}`
}

/**
 * 把URL参数中序列化对象转为JSON对象
 * 如:a=1&b=2&b=3&c=4 转为 {a:1,b:[2,3],c:4}
 * @param str
 */
export const unserializeURLParam = (strPara) => {
  let regResult
  const ret = {}
  const regPara = /([^&=]+)=([\w\W]*?)(&|$|#)/g
  while ((regResult = regPara.exec(strPara)) !== null) {
    const k = regResult[1]
    const v = regResult[2]
    if (!ret[k]) {
      ret[k] = v
    } else if (Object.prototype.toString.call(ret[k]) === '[object Array]') {
      ret[k].push(v) // 如果是数组，则直接把参值放进去
    } else {
      ret[k] = [ret[k]] // 如果之前的值，则转换成数组，把值放进去
      ret[k].push(v)
    }
  }
  return ret
}

function extend(target, ...sources) {
  sources.forEach(source => {
    for (const key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        target[key] = source[key];
      }
    }
  });
  return target;
}

/**
 * 把URL中的URL地址和参数部分分解出来
 * http://www.amasoft.com/abc?a=1&b=2&b=3&c=4 {url:'http://www.amasoft.com/abc',param:{a:1,b[2,3],c:4}}
 * @param url
 * @returns {{url: string, param: {}}}
 */
export const parseURL = (url) => {
  const ret = { url, param: {} }

  const regUrl = /^([^\?]+)\?([\w\W]+)$/
  const arrUrl = regUrl.exec(url)

  if (arrUrl && arrUrl[2]) {
    ret.url = arrUrl[1]
    ret.param = unserializeURLParam(arrUrl[2])
  } else {
    return ret
  }

  return ret
}

export const serializeParam = (params, field) => {
  let str = ''
  if (typeof params === 'string') {
    str = params
  } else if (Array.isArray(params) && field) {
    params.forEach((p) => {
      if (typeof p === 'string' || typeof p === 'number') {
        str = `${str}&${field}=${p}`
      }
    })
  } else {
    Object.keys(params).forEach((p) => {
      if (Array.isArray(params[p])) {
        str = `${str}&${serializeParam(params[p], p)}`
      } else {
        str = `${str}&${p}=${params[p]}`
      }
    })
  }
  return encodeURIComponent(str.replace(/^&/g, ''))
}

const authorityCheck = async(status, rej) => {
  if(process.env.NODE_ENV == 'production'){
    let env = process.env.INJECT.vueAppEnv
    if(process.env.INJECT&&env){
      cache.clear()
      let globalConfig = await import(`../../../framework/global.${env}.json`)
      window.location.replace(globalConfig.logoutUrl)
    }else{
      cache.clear()
      window.location.reload()
    }
  }else{
    cache.clear()
    window.location.reload()
  }
  // if (status === 'session invalid') {
  //   cache.clear()
  //   window.location.reload()
  // } else if (status === 'kick out') {
  //   const countEnd = () => {
  //     cache.clear()
  //     window.location.reload()
  //   }
  //   Modal.error({
  //     title: getComponentLangData().kickout.title,
  //     content: <span>{getComponentLangData().kickout.content}
  //       <CountDown count={30} countEnd={countEnd} />{getComponentLangData().kickout.count}</span>,
  //     okText: getComponentLangData().kickout.jump,
  //     onOk: () => {
  //       cache.clear()
  //       window.location.reload()
  //     }
  //   })
  // } else {
  //   rej && rej()
  //   Modal.error({
  //     title: getComponentLangData().sessionInvalid.title,
  //     content: getComponentLangData().sessionInvalid.content,
  //     onOk: () => {
  //       cache.clear()
  //       window.location.reload()
  //     }
  //   })
  // }
}

const checkAxiosJsonFormat = (response) => {
  let isJson = false
  if (response?.headers?.['Content-Type']?.indexOf('json') > -1) {
    isJson = true
  }
  return isJson
}
const checkJsonFormat = (xhr) => {
  let isJson = false
  if (xhr.getResponseHeader('Content-Type') && xhr.getResponseHeader('Content-Type').indexOf('json') > -1) {
    isJson = true
  }
  return isJson
}

const serializeRestricted = (obj) => {
  const array = []
  Object.keys(obj).forEach((key) => {
    const value = obj[key]
    array.push(key.concat('=', value instanceof Array ? value.toString() : value))
  })
  return array.join('&')
}

export const restAjax = (url, type, data, request,contextPath) => {
  let context = '';
  if(contextPath){
    context = contextPath;
  }else{
    context = getContextFromRouter()
  }
  // 网络请求
  const urlObject = parseURL(url)
  const reqURL = url.startsWith('http') ? urlObject.url : (context&&serviceContext(context)||serviceContext())+urlObject.url
  let paramObject = {}
  if (data) {
    if (typeof data !== 'object') {
      paramObject = unserializeURLParam(data) // 如果传的参数是字串，则对字串进行解析处理
    } else {
      paramObject = data
    }
  }

  // 未考虑到数组？做了数据为数组时的兼容，时间紧急，如有问题请自行修改
  let reqData = urlObject.param || {} // 默认URL中参数填充，如果参数列表中有更新的，则使用更新的
  if (paramObject instanceof Object && !(paramObject instanceof Array)) {
    extend(reqData, paramObject)
  } else {
    reqData = paramObject
  }
  // console.log('url-param:',reqData,parseParam(reqData));
  if (type.toLowerCase() === 'get') {
    reqData = parseParam(reqData)
  }
  if (!axiosInstance) {
    initAxios()
  }
  return axiosInstance({
    url: reqURL,
    method: type,
    data: typeof reqData === 'string' ? reqData : CircularJSON.stringify(reqData),
    cache: false,
    ...request,
  })
    .then(response => {
      if (response.headers['www-authenticate'] && response.status === 401) {
        authorityCheck(response.headers['www-authenticate'])
      } else {
        return response.data
      }
    })
    .catch((error) => {
      if (error.response && error.response.headers['www-authenticate'] && error.response.status === 401) {
        authorityCheck(error.response.headers['www-authenticate'], () => {
          Promise.reject(error.response.data || error.message || error.response.status)
        })
      } else {
        Promise.reject(error.response.data || error.message || error.response.status)
      }
    })
}

// 以下是加密所需
export const restAjaxRsa = (url, type, data, request,contextPath) => {
  let context = '';
  if(contextPath){
    context = contextPath;
  }else{
    context = getContextFromRouter()
  }
  // 网络请求
  const urlObject = parseURL(url)
  const reqURL = url.startsWith('http') ? urlObject.url : (context&&serviceContext(context)||serviceContext())+urlObject.url
  let paramObject = {}
  if (data) {
    if (typeof data !== 'object') {
      paramObject = unserializeURLParam(data) // 如果传的参数是字串，则对字串进行解析处理
    } else {
      paramObject = data
    }
  }

  // 未考虑到数组？做了数据为数组时的兼容，时间紧急，如有问题请自行修改
  let reqData = urlObject.param || {} // 默认URL中参数填充，如果参数列表中有更新的，则使用更新的
  if (paramObject instanceof Object && !(paramObject instanceof Array)) {
    extend(reqData, paramObject)
  } else {
    reqData = paramObject
    // console.log('reqData=>',reqData);
  }
  // console.log('url-param:',reqData,parseParam(reqData));
  if (type.toLowerCase() === 'get' || type.toLowerCase() === 'delete') {
    reqData = parseParam(reqData)
  }

  const config = {
    ...request
  }
  const requestData = typeof reqData === 'string' ? reqData : CircularJSON.stringify(reqData)
  if (!axiosInstance) {
    initAxios()
  }
  return axiosInstance({
    method: type,
    url: reqURL,
    data: requestData,
    cache: false,
    ...config
  }).then(response => {
    const result = response.data
    const headers = response.headers

    if (headers['www-authenticate'] && response.status === 401) {
      authorityCheck(headers['www-authenticate'], () => {
        Promise.reject(response.data || response.statusText)
      })
      // cache.clear();
      // window.location.reload();
    } else {
      // 获取响应头
      const _KEY_ = cache.getItem('_KEY_')
      const GCM_IV = cache.getItem('AES_GCM_PKCS5_IV')
      const destinyKeyResponse = headers.destinykey

      if (destinyKeyResponse === undefined || destinyKeyResponse === '') {
        console.error(securityConfig.RESPONSE_DIGEST_NULL)
        return
      }

      const plaintHeaderStr = secretTools.doSymmetricDecrypt(destinyKeyResponse,_KEY_, GCM_IV)
      const header = CircularJSON.parse(plaintHeaderStr)

      // 判断时间戳
      if (new Date().getTime() - header.timeStamp > securityConfig.TIME_INTERVAL_AES) {
        console.error(securityConfig.TIME_INTERVAL_MESSAGE)
        return
      }

      // 计算摘要，判断合法性
      const digest = secretTools.getDigest(response.request.response)
      if (digest !== header.digest) {
        console.error(securityConfig.RESPONSE_DIGEST_ERROR)
        return
      }

      return CircularJSON.parse(secretTools.doSymmetricDecrypt( result,_KEY_, GCM_IV))
    }
  })
    .catch(error => {
      const response = error.response
      if (response && response.headers['www-authenticate'] && response.status === 401) {
        authorityCheck(response.headers['www-authenticate'], () => {
          Promise.reject(response.data || error || response.status)
        })
        // cache.clear();
        // window.location.reload();
      } else {
        Promise.reject(response.data || error || response.status)
      }
    })
}

export const restAjaxPlain = (url, type, data, request,contextPath) => {
  let context = '';
  if(contextPath){
    context = contextPath;
  }else{
    context = getContextFromRouter()
  }
// 针对已经被编码过的URL解码,对无编码的URL不影响
  const decodeUrl = decodeURIComponent(url)
// 网络请求
  const urlObject = parseURL(`/restPlain${decodeUrl}`)
  const reqURL = url.startsWith('http') ? urlObject.url : (context&&serviceContext(context)||serviceContext())+urlObject.url
  let paramObject = {}
  if (data) {
    if (typeof data !== 'object') {
      paramObject = unserializeURLParam(data) // 如果传的参数是字串，则对字串进行解析处理
    } else {
      paramObject = data
    }
  }
  if (request && request.data) {
    if (typeof request.data === 'object') {
      extend(paramObject, request.data)
    } else {
      const deserializeParam = unserializeURLParam(request.data)
      Object.keys(deserializeParam).forEach((key) => {
        deserializeParam[key] = encodeURIComponent(deserializeParam[key])
      })
      extend(paramObject, CircularJSON.parse(decodeURIComponent(CircularJSON.stringify(deserializeParam))))
    }
  }
// 未考虑到数组？做了数据为数组时的兼容，时间紧急，如有问题请自行修改
  let reqData = urlObject.param || {} // 默认URL中参数填充，如果参数列表中有更新的，则使用更新的
  if (paramObject instanceof Object && !(paramObject instanceof Array)) {
    extend(reqData, paramObject)
  } else {
    reqData = paramObject
  }

  let plainData = JSON.stringify(reqData)
  if (request?.headers?.["Content-Type"]) {
    if (request?.headers?.["Content-Type"].indexOf('x-www-form-urlencoded') !== -1) {
      plainData = decodeURIComponent(parseParam(reqData))
    }
  }
// 计算摘要和时间戳
  const _KEY_ = cache.getItem('_KEY_')
  const GCM_IV = cache.getItem('AES_GCM_PKCS5_IV')

// 连带uri一起计算，拦截path参数
  const destinyKeyRequest = secretTools.createSymmetricDestinyKey(plainData + urlObject.url,_KEY_, GCM_IV)
  let config = {
    method: type,
    url: reqURL,
    data: type.toLowerCase() === 'get' ? { plainData } : plainData,
    cache: false,
    headers: {
      'destinyKey': destinyKeyRequest
    }
  }
  config = mergeObjs(config, request)
  // const requestData = type.toLowerCase() === 'get' ? `plainData=${encodeURIComponent(plainData)}` : plainData
  if (!axiosInstance) {
    initAxios()
  }
  return axiosInstance(config)
    .then(response => {
      const result = response.data

      // 获取响应头
      const destinyKeyResponse = response.headers.destinykey
      if (destinyKeyResponse === undefined || destinyKeyResponse === '') {
        console.error(securityConfig.RESPONSE_DIGEST_NULL)
        return
      }
      const plaintHeaderStr = secretTools.doSymmetricDecrypt( destinyKeyResponse,_KEY_, GCM_IV)
      const header = CircularJSON.parse(plaintHeaderStr)

      // 判断时间戳
      if (new Date().getTime() - header.timeStamp > securityConfig.TIME_INTERVAL_AES) {
        console.error(securityConfig.TIME_INTERVAL_MESSAGE)
        return
      }
      // 计算摘要，判断合法性
      // const digest = secretTools.getDigest(CircularJSON.stringify(result))
      const digest = secretTools.getDigest(response.request.response)
      if (digest !== header.digest) {
        console.error(securityConfig.RESPONSE_DIGEST_ERROR)
        return
      }

      if (response.headers['www-authenticate'] && response.status === 401) {
        authorityCheck(response.headers['www-authenticate'])
        // cache.clear();
        // window.location.reload();
        // reject();
      } else {
          return result
      }
    })
    .catch(error => {
      console.log(error)
      return Promise.reject(error)
    })
}

export const restBpmnAjaxPlain = (url, type, data, request,contextPath) => {
  let context = '';
  if(contextPath){
    context = contextPath;
  }else{
    context = getContextFromRouter()
  }
  // 针对已经被编码过的URL解码,对无编码的URL不影响
  const decodeUrl = decodeURIComponent(url)
  // 网络请求
  const urlObject = parseURL(`/restPlain${decodeUrl}`)
  const reqURL = url.startsWith('http') ? urlObject.url : (context&&serviceContext(context)||serviceContext())+urlObject.url
  let paramObject = {}
  if (data) {
    if (typeof data !== 'object') {
      paramObject = unserializeURLParam(data) // 如果传的参数是字串，则对字串进行解析处理
    } else {
      paramObject = data
    }
  }
  if (request && request.data) {
    if (typeof request.data === 'object') {
      extend(paramObject, request.data)
    } else {
      const deserializeParam = unserializeURLParam(request.data)
      Object.keys(deserializeParam).forEach(function(key) {
        deserializeParam[key] = encodeURIComponent(deserializeParam[key])
      })
      extend(paramObject, CircularJSON.parse(decodeURIComponent(CircularJSON.stringify(deserializeParam))))
    }
  }
  // 未考虑到数组？做了数据为数组时的兼容，时间紧急，如有问题请自行修改
  let reqData = urlObject.param || {} // 默认URL中参数填充，如果参数列表中有更新的，则使用更新的
  if (paramObject instanceof Object && !(paramObject instanceof Array)) {
    extend(reqData, paramObject)
  } else {
    reqData = paramObject
  }

  let plainData = CircularJSON.stringify(reqData)
  if (request?.headers?.["Content-Type"]) {
    if (request?.headers?.["Content-Type"].indexOf('x-www-form-urlencoded') !== -1) {
      plainData = decodeURIComponent(parseParam(reqData))
    }
  }
  // 计算摘要和时间戳
  const _KEY_ = cache.getItem('_KEY_')
  const GCM_IV = cache.getItem('AES_GCM_PKCS5_IV')
  // 连带uri一起计算，拦截path参数
  const destinyKeyRequest = secretTools.createSymmetricDestinyKey( plainData + urlObject.url,_KEY_, GCM_IV)

  const config = {
    headers: {
      'destinyKey': destinyKeyRequest,
    },
    ...request,
  }
  // const requestData = type.toLowerCase() === 'get' ? `plainData=${encodeURIComponent(plainData)}` : plainData
  if (!axiosInstance) {
    initAxios()
  }
  return axiosInstance({
    method: type,
    url: reqURL,
    data: type.toLowerCase() === 'get' ? { plainData } : plainData,
    cache: false,
    ...config
  })
    .then(response => {
      const result = response.data

      // 获取响应头
      const destinyKeyResponse = response.headers.destinykey
      if (destinyKeyResponse === undefined || destinyKeyResponse === '') {
        console.error(securityConfig.RESPONSE_DIGEST_NULL)
        return
      }
      const plaintHeaderStr = secretTools.doSymmetricDecrypt(destinyKeyResponse,_KEY_, GCM_IV)
      const header = CircularJSON.parse(plaintHeaderStr)

      // 判断时间戳
      if (new Date().getTime() - header.timeStamp > securityConfig.TIME_INTERVAL_AES) {
        console.error(securityConfig.TIME_INTERVAL_MESSAGE)
        return
      }
      // 计算摘要，判断合法性
      // const digest = secretTools.getDigest(CircularJSON.stringify(result))
      const digest = secretTools.getDigest(response.request.response)
      if (digest !== header.digest) {
        console.error(securityConfig.RESPONSE_DIGEST_ERROR)
        return
      }

      if (response.headers['www-authenticate'] && response.status === 401) {
        authorityCheck(response.headers['www-authenticate'])
        // cache.clear();
        // window.location.reload();
        // reject();
      } else {
        const isJson = checkAxiosJsonFormat(response)
        if (isJson) {
          return CircularJSON.parse(result)
        } else {
          return result
        }
      }
    })
    .catch(error => {
      console.log(error)
      return Promise.reject(error)
    })
}
export const restAjaxEncrypt = (url, type, data, request,contextPath) => {
  let context = '';
  if(contextPath){
    context = contextPath;
  }else{
    context = getContextFromRouter()
  }
  // 针对已经被编码过的URL解码,对无编码的URL不影响
  const decodeUrl = decodeURIComponent(url)
  // 网络请求
  const urlObject = parseURL(`/restEncrypt${decodeUrl}`)
  const reqURL = url.startsWith('http') ? urlObject.url : (context&&serviceContext(context)||serviceContext())+urlObject.url
  let paramObject = {}
  if (data) {
    if (typeof data !== 'object') {
      paramObject = unserializeURLParam(data) // 如果传的参数是字串，则对字串进行解析处理
    } else {
      paramObject = data
    }
  }
  if (request && request.data) {
    if (typeof request.data === 'object') {
      extend(paramObject, request.data)
    } else {
      const deserializeParam = unserializeURLParam(request.data)
      Object.keys(deserializeParam).forEach((key) => {
        deserializeParam[key] = encodeURIComponent(deserializeParam[key])
      })
      extend(paramObject, CircularJSON.parse(decodeURIComponent(CircularJSON.stringify(deserializeParam))))
    }
  }
  // 未考虑到数组？做了数据为数组时的兼容，时间紧急，如有问题请自行修改
  let reqData = urlObject.param || {} // 默认URL中参数填充，如果参数列表中有更新的，则使用更新的
  if (paramObject instanceof Object && !(paramObject instanceof Array)) {
    extend(reqData, paramObject)
  } else {
    reqData = paramObject
  }
  let plainData3 = CircularJSON.stringify(reqData)
  if (request?.headers?.["Content-Type"]) {
    if (request?.headers?.["Content-Type"].indexOf('x-www-form-urlencoded') !== -1) {
      plainData3 = decodeURIComponent(parseParam(reqData))
    }
  }
  const _KEY_ = cache.getItem('_KEY_')
  const GCM_IV = cache.getItem('AES_GCM_PKCS5_IV')
  const encryptedData = secretTools.doAsymmetricEncrypt( plainData3,_KEY_, GCM_IV,)
  const destinyKeyRequest = secretTools.createSymmetricDestinyKey(encryptedData + urlObject.url,_KEY_, GCM_IV)
  if (!axiosInstance) {
    initAxios()
  }
  axiosInstance({
    method: type,
    url: reqURL,
    headers: {
      'destinyKey': destinyKeyRequest
    },
    ...request,
    data: type.toLowerCase() === 'get' ? {encryptedData} : encryptedData,
    timeout: 5000, // 设置超时时间为5秒钟
  })
    .then(response => {
      const result = response.data;
      const destinyKeyResponse = response.headers.destinykey;
      if (destinyKeyResponse === undefined || destinyKeyResponse === '') {
        console.error(securityConfig.RESPONSE_DIGEST_NULL)
        return
      }

      const plaintHeaderStr = secretTools.doSymmetricDecrypt(destinyKeyResponse,_KEY_, GCM_IV)
      const header = CircularJSON.parse(plaintHeaderStr)
      // 判断时间戳
      if (new Date().getTime() - header.timeStamp > securityConfig.TIME_INTERVAL_AES) {
        console.error(securityConfig.TIME_INTERVAL_MESSAGE);
        return;
      }
      // 计算摘要，判断合法性
      const digest = secretTools.getDigest(result);
      if (digest !== header.digest) {
        console.error(securityConfig.RESPONSE_DIGEST_ERROR);
        return;
      }

      const plainData = secretTools.doSymmetricDecrypt(result,_KEY_, GCM_IV);

      if (response.headers['www-authenticate'] && response.status === 401) {
        authorityCheck(response.headers['www-authenticate']);
        // cache.clear();
        // window.location.reload();
        // reject();
      } else {
        const isJson = checkJsonFormat(response);
        if (isJson) {
          return CircularJSON.parse(plainData);
        } else {
          return plainData;
        }
      }
    })
    .catch(error => {
      if (error.response && error.response.headers['www-authenticate'] && error.response.status === 401) {
        authorityCheck(error.response.headers['www-authenticate'], () => {
          Promise.reject(error.response.data || error || error.response.status);
        });
        // cache.clear();
        // window.location.reload();
      } else if (error.response && error.response.status === 408) {
        // 后端session超时时，需重新登录
        cache.clear();
        window.location.reload();
      } else {
        const plainData = secretTools.doSymmetricDecrypt(error.response.data,_KEY_, GCM_IV);
        const isJson = checkJsonFormat(error.response);
        if (isJson) {
          Promise.reject(CircularJSON.parse(plainData) || error || error.response.status);
        } else {
          Promise.reject(plainData || error || error.response.status);
        }
      }
    });
}

export const ajaxDownloadFile = (url, data, type, header, downloadFileName, callback,contextPath) => {
  let context = '';
  if(contextPath){
    context = contextPath;
  }else{
    context = getContextFromRouter()
  }
  // 针对已经被编码过的URL解码,对无编码的URL不影响
  return new Promise((resolve, reject) => {
    const decodeUrl = decodeURIComponent(url)
    const xhh = new XMLHttpRequest()

    const urlObject = parseURL(`/restDownload${decodeUrl}`)
    const reqURL = url.startsWith('http') ? urlObject.url : getRequestURL(urlObject.url,false,context)

    let paramObject = {}
    if (data) {
      if (typeof data !== 'object' && type !== 'post') {
        paramObject = unserializeURLParam(data)
      } else {
        paramObject = data
      }
    }
    let reqData = {}
    if (paramObject instanceof Object && !(paramObject instanceof Array)) {
      extend(reqData, paramObject)
    } else {
      reqData = paramObject
    }

    let plainData = CircularJSON.stringify(reqData)
    // 计算摘要和时间戳
    const _KEY_ = cache.getItem('_KEY_')
    const GCM_IV = cache.getItem('AES_GCM_PKCS5_IV')
    // 连带uri一起计算，拦截path参数
    let destinyKeyRequest = ''

    let postParam = ''
    if (type.toLowerCase() === 'get') {
      destinyKeyRequest = secretTools.createSymmetricDestinyKey(plainData + urlObject.url,_KEY_, GCM_IV)
      plainData = `plainData=${encodeURIComponent(plainData)}`
      xhh.open(type, `${reqURL}?${plainData}`, true)
    } else {
      postParam = reqData
      destinyKeyRequest = secretTools.createSymmetricDestinyKey( postParam + urlObject.url,_KEY_, GCM_IV)
      xhh.open(type, reqURL, true)
    }
    xhh.responseType = 'blob'
    xhh.setRequestHeader('destinyKey', destinyKeyRequest)
    xhh.setRequestHeader('X-SESSION-TOKEN', cache.getSessionId())
    if (header !== null) {
      Object.keys(header).forEach((key) => {
        xhh.setRequestHeader(key, header[key])
      })
    }
    const downloadFailed = '下载失败'
    xhh.onreadystatechange = () => {
      if (xhh.readyState === 4) {
        if (xhh.status === 200) {
          let filename = null
          if (downloadFileName !== null && downloadFileName !== '') {
            filename = downloadFileName
          } else {
            if (xhh.getResponseHeader('Content-Disposition')) {
              // console.log(xhh.getResponseHeader('Content-Disposition'))
              const disposition = decodeURIComponent(xhh.getResponseHeader('Content-Disposition'))
              filename = disposition.split(';')[1].split('=')[1]
              while (filename.indexOf('"') > -1) {
                filename = filename.replace('"', '')
              }
            }

            if (filename) {
              filename = decodeURIComponent(filename)
              // filename = filename.substring(1,filename.length - 1);
            }
          }
          if ('msSaveOrOpenBlob' in navigator) {
            const blob = new Blob([xhh.response], { type: 'text/plain' })
            if (!filename) {
              filename = '下载文件'
            }
            window.navigator.msSaveOrOpenBlob(blob, filename)
          } else {
            const url = URL.createObjectURL(xhh.response);
            const a = document.createElement('a');
            a.style.cssText = 'display:none;';
            if(filename !== null){
              a.download = filename;
            }
            a.href = url;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url)
          }
        } else {
          // Message.error(xhh.statusText || downloadFailed)
        }
      } else if (xhh.status === 408) {
        cache.clear()
        window.location.reload()
      }
    }
    xhh.onerror = (e) => {
      if (xhh.status === 408) {
        cache.clear()
        window.location.reload()
      } else {
        Message.error(downloadFailed)
      }
    }
    xhh.onloadend = (e) => {
      if(xhh.status ===200){

        resolve('complete')

      }else{
        let reader = new FileReader();
        reader.readAsText(xhh.response,'utf-8');
        reader.onload=()=>{
          reject(JSON.parse(reader.result));
        }
      }
      
    }
    xhh.send(postParam)
  })
}

// 仅供访问前端服务器使用
export const getForWeb = (url, param, request,contextPath) => {
  return restAjax(url, 'get', param, request,contextPath)
}
// 仅供访问前端服务器使用
export const postForWeb = (url, param, request,contextPath) => {
  return restAjax(url, 'post', param, request,contextPath)
}

export const get = (url, param, request,contextPath) => {
  if (encryption) {
    return restAjaxPlain(url, 'get', param, request,contextPath)
  }
  return restAjax(url, 'get', param, request,contextPath)
}
export const post = (url, param, request,contextPath) => {
  if (encryption) {
    return restAjaxPlain(url, 'post', param, request,contextPath)
  }
  return restAjax(url, 'post', param, request,contextPath)
}
export const put = (url, param, request,contextPath) => {
  return restAjax(url, 'put', param, request,contextPath)
}
export const del = (url, param, request,contextPath) => {
  return restAjax(url, 'delete', param, request,contextPath)
}
export const getCommon = (url, param, request,contextPath) => {
  return restAjax(url, 'get', param, request,contextPath)
}
export const postCommon = (url, param, request,contextPath) => {
  return restAjax(url, 'post', param, request,contextPath)
}

export const getBpmn = (url, param, request,contextPath) => {
  if (encryption) {
    return restBpmnAjaxPlain(url, 'get', param, request,contextPath)
  }
  return restAjax(url, 'get', param, request,contextPath)
}

// 以下是加密所需
export const postRsa = (url, param, request,contextPath) => {
  return restAjaxRsa(url, 'post', param, request,contextPath)
}
// 签名
export const getPlain = (url, param, request,contextPath) => {
  return restAjaxPlain(url, 'get', param, request,contextPath)
}
export const postPlain = (url, param, request,contextPath) => {
  return restAjaxPlain(url, 'post', param, request,contextPath)
}
// 加密
export const getEncrypt = (url, param, request,contextPath) => {
  return restAjaxEncrypt(url, 'get', param, request,contextPath)
}
export const postEncrypt = (url, param, request,contextPath) => {
  return restAjaxEncrypt(url, 'post', param, request,contextPath)
}

export const download = (url, type = 'get', param, callback,postType='default',contextPath) => {   
  if (encryption) {
    let header = { 'Content-Type': 'application/json; charset=UTF-8' }
    let downloadFileName = ''
    if (param && param.filename) {
      downloadFileName = param.filename
    }
    let param1 = param
    if (typeof param === 'object') {
    
      //form的默认提交方式
      if(!postType || postType=='default'){
        param1 = CircularJSON.parse(decodeURIComponent(CircularJSON.stringify(param)))
      }
      else{
        param1 = JSON.stringify(param)
      }
    } else {
      param1 = decodeURIComponent(param)
    }
    if (type === 'post') {
      //form的默认提交方式
      if(postType=='default'){
        param1 = serializeRestricted(param1)
        header = { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' }
      }
    }
    return ajaxDownloadFile(url, param1, type, header, downloadFileName, callback,contextPath)
  }
  return new Promise((resolve, reject) => {
    // 下载操作
    // 创建
    let div = document.getElementById('download_div')
    if (!div) {
      div = document.createElement('div')
      div.setAttribute('id', 'download_div')
      document.body.appendChild(div)
    }
    const divChild = document.createElement('div')
    div.appendChild(divChild)
    const removeDom = () => {
      div.removeChild(divChild)
    }
    // 渲染执行
    createApp(<RestDownLoad url={url} type={type} param={param} removeDom={removeDom} />).mount(divChild)
    resolve('complete')
  })
}

/**
 *
 * @param {*} data
 * 格式:
 {
        behaviorName: '',//行为名称
        pageRoute: window.location.hash?.split('?')[0].substr(2),//所在页面路径
        behaviorClass: 'Click',//行为分类 Click:点击行为、Visit:访问行为、Browse:浏览行为
        behaviorContentClass: 'Button', // 行为内容分类 Button：按钮、Hyperlinks：超链接、Icon：图标 、Login：登录、Login failed：登陆失败、Logout：登出、Menu：菜单、PageView：页面浏览、Tab：tab页
        requestQueryString: requestQueryString //请求查询参数
    };
 */
export const getAuditConfig = (data) => {
  if (!behaviorAuditEnable) {
    return
  }
  if (data?.requestQueryString === 'null') {
    // 防止JSON.parse(null)这种情形
    data.requestQueryString = null
  }
  get('/audit/behavior/behaviorAuditConf').then(res => {
    const confOptionList = res.confOptionList
    if (confOptionList.length > 0) {
      if (confOptionList.includes(data.behaviorClass)) {
        post('/audit/behavior/saveAudit', { ...data },null,'config')
      }
    }
  }).catch(err => {
    console.log(err)
  })
}

//上传文件
export const postFile = (baseUrl,contextPath,url,formData) => {
  let context = '';
  if(contextPath){
    context = contextPath;
  }else{
    context = getContextFromRouter()
  }

  const reqURL =getRequestURL(url,false,contextPath);
  let headers= {'Content-Type': 'multipart/form-data'};
  if (!axiosInstance) {
    initAxios(baseUrl,5000,headers,'post');
  }
  return axiosInstance({
    url: reqURL,//baseUrl+context+url,
    method: 'post',
    data: formData,
    cache: false,   
  })
  .then(response => {
    if (response.headers['www-authenticate'] && response.status === 401) {
      authorityCheck(response.headers['www-authenticate'])
    } else {
      return response
    }
  })
  .catch((error) => {
    if (error.response && error.response.headers['www-authenticate'] && error.response.status === 401) {
      authorityCheck(error.response.headers['www-authenticate'], () => {
        return Promise.reject(error.response.data || error.message || error.response.status)
      })
    } else {
      return Promise.reject(error.response?.data || error.message || error.response?.status)
    }
  })
}