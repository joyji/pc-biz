<template>
  <component :is='render'/>
</template>

<script lang='jsx' setup>
import { I18N, secret } from '@amix/tools'
import login from '@/apis/login'
import ImageFlow from '../../../../appframe/Common/DashBoard/Board/Imageflow.vue'
import AboutMockFlow from '../../../../appframe/Common/DashBoard/Board/blockflow.vue'

import {useRouter} from 'vue-router'

const router = useRouter()

const {encrypt} = secret

let _this  = getCurrentInstance().proxy
const {getLocationURL, getCommon, getRequestURL} = _this.$rest
let timetamp
const {lang, langType} = I18N

const state = reactive({
  loadState: false,
  verificationCodeEnable: false,
  verificationCodeType: null,
  isAllow: 'Yes',
  showDown: false,
  actuallyMoveDistance: 0,
  successValid: false,
  timestamp: '',
  mockValidSuccess: false,
  loadResult: null,
  lang: I18N.lang,
  langType: I18N.langType
})

onMounted(() => {
  document.addEventListener('keyup', function (e) {
    if (e.keyCode === 13) {
      const submitButton = document.getElementById('submit')
      if (submitButton) {
        submitButton.click()
      }
    }
  })
  // getVerificationCodeConfig()
})

const submit = async () => {
  state.loadState = true
  const inputSelector = document.querySelectorAll('input')
  const rememberMe = false
  const {actuallyMoveDistance, verificationCodeType} = state
  const param = {
    username: inputSelector[0].value,
    password: inputSelector[1].value,
    rememberMe,
    language: ''
  }
  if (state.verificationCodeEnable) {
    if (verificationCodeType !== 'move') {
      param.verificationKey = state.timestamp
      if (state.verificationCodeType === 'slider') {
        param.verificationValue = actuallyMoveDistance
      } else {
        param.verificationValue = inputSelector[2].value
      }
    }
  }
  // catch已经在基础框架层处理
  const loginResult = await login(param)
  if (loginResult.code === '2000') {
    _this.$router.replace('/').then(_=>{
      window.location.reload()
    })
  } else if (loginResult.code === '5008') {
    getVerificationCodeImg()
    const resultlog = document.getElementById('resultlog')
    if (resultlog) {
      resultlog.style.display = 'inline-block'
      resultlog.textContent = langData.base.appframe.login.captchaError
    }
  } else if (loginResult.code === '1001') {
    getVerificationCodeImg()
    const submitButton = document.getElementById('submit')
    if (submitButton) {
      submitButton.className = 'loginBtn-active'
    }

    const resultlog = document.getElementById('resultlog')
    if (resultlog) {
      resultlog.style.display = 'inline-block'
      resultlog.textContent = langData.base.appframe.login.emptyValueError
    }
  } else {
    getVerificationCodeImg()
    const submitButton = document.getElementById('submit')
    if (submitButton) {
      submitButton.className = 'loginBtn-active'
    }

    const resultlog = document.getElementById('resultlog')
    if (resultlog) {
      resultlog.style.display = 'inline-block'
      resultlog.textContent = langData.base.appframe.login.loginError
    }
  }
  state.loadState = false
}

const openNewPage = () => {
  const param = {
    noMenu: true,
    noLogin: true
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(param)))
  window.open(getLocationURL(`/main.html#/Person/ModifyPassword/?${paramStr}`))
}

const pageItems = () => {
  return [{value: 1, key: 'app_1'}, {value: 2, key: 'app_2'}, {value: 3, key: 'app_3'}]
      .map(item => <span key={item.key} onClick={() => props.loginPage(item.key)}>{item.value}</span>)
}

const langeChange = (flag) => {
  const value = flag ? 'zhCN' : 'en'
  document.title = title[value]
  state.lang = value
  // 切换语言,?是否需要刷新
  I18N.switchLang(value)
  state.loadState = true
  state.loadState = false
}

const getVerificationCodeImg = () => {
  if (!state.verificationCodeEnable || state.verificationCodeType === 'move' || state.verificationCodeType === 'slider') {
    return
  }
  let imgUrl = getRequestURL(`/captcha/getVerificationCodeImg`)
  getTimesTamp()
  if (imgUrl.indexOf('?') > -1) {
    imgUrl = imgUrl + '&timestamp=' + timetamp
  } else {
    imgUrl = imgUrl + '?timestamp=' + timetamp
  }
  state.imgUrl = imgUrl
  state.timestamp = timetamp
}

const getTimesTamp = () => {
  timetamp = new Date().getTime() + '-' + Math.ceil(Math.random() * 100000)
  return timetamp
}

const getVerificationCodeConfig = () => {
  getCommon(`/captcha/getVerificationCodeConfig`).then((config) => {
    state.verificationCodeEnable = config.enable
    state.verificationCodeType = config.type
    getVerificationCodeImg()
  }).catch(() => {
    state.verificationCodeEnable = false
  })
}

const changeStatus = () => {
  const {verificationCodeType} = state
  const nameValue = document.querySelector('#username')
  const passValue = document.querySelector('#password')
  if (verificationCodeType === 'slider') {
    _this.$refs.childRef.init()
    setTimeout(() => {
      if (nameValue.value && passValue.value) {
        state.showDown = true
      }
    }, 600)
  }
  if (verificationCodeType !== 'slider') {
    if (verificationCodeType === 'move' && state.mockValidSuccess === false) {
      const resultlog = document.getElementById('resultlog')
      if (resultlog) {
        resultlog.style.display = 'inline-block'
        resultlog.textContent = langData.base.appframe.login.captchaError
      }
      setTimeout(() => {
        resultlog.style.display = 'none'
      }, 3000)
      return
    }
    submit()
  }
}

const flowSuccess = (value, times) => {
  state.showDown = false
  state.successValid = true
  state.actuallyMoveDistance = value
  state.timestamp = times
  flowExecute()
}

const flowExecute = () => {
  const {successValid} = state
  new Promise((resolve, reject) => {
    if (successValid === true) {
      resolve()
    } else {
      reject(new Error())
    }
  }).then(submit)
}

const flowError = () => {
  return false
}

const flowCancel = () => {
  state.showDown = false
}

const moveSuccess = () => {
  state.mockValidSuccess = true
}

const moveInit = () => {
  state.mockValidSuccess = false
  changeStatus()
}

const render = () => {
  const {showDown, verificationCodeEnable} = state
  return (
      <div class='container'>
        <div class='container-top'>
          {/* <div id='top-Icon'>
          </div> */}
          <div class='topRight-Icon'>
            <span class='line'/>
            <span class='settingIcon' id='setting'/>
            <span class='line'/>
            <span class='serviceIcon' id='service'/>
          </div>
        </div>
        <div class='container-box'>
          <div class='box-header'>
            <div>{langData.base.appframe.login.app_1_slogan}</div>
          </div>

          <Form
              class='loginFrame-form'
              onFinish={changeStatus}
          >
            <FormItem
                class='loginFrame-form-user'
                name='username'
            >
              <Input
                  class='loginFrame-user'
                  prefix={<span class='customer-icon'/>}
                  placeholder={langData.base.appframe.login.accountPlaceholder}
                  bordered={false}
                  allowClear
              />
            </FormItem>
            <FormItem
                class='loginFrame-form-password'
                name='password'
            >
              <Input
                  class='loginFrame-password'
                  prefix={<span class='password-icon'/>}
                  type='password'
                  placeholder={langData.base.appframe.login.passwordPlaceholder}
                  bordered={false}
              />
            </FormItem>
            {
              verificationCodeEnable === true && state.verificationCodeType === 'kaptcha' ?
                  <FormItem
                      class='loginFrame-form-captcha'
                      name='captcha'
                  >
                    <span style={{display: 'flex', alignItems: 'center'}}>
                      <Input
                          class='loginFrame-captcha'
                          prefix={<span class='Verification-icon'
                                        style={{
                                          marginLeft: '24px',
                                          transform: 'scale(1.4)',
                                          marginRight: '2px'
                                        }}
                          />}
                          placeholder={langData.base.appframe.login.captchaPlaceholder}
                          bordered={false}
                      />
                      <div class='container-verification-img' onClick={getVerificationCodeImg}>
                        <img id='verificationCodeImg' src={state.imgUrl}/>
                      </div>
                    </span>
                  </FormItem> : null
            }
            {
              verificationCodeEnable === true && state.verificationCodeType === 'move' ?
                  // state.isAllow === 'Yes' ?
                  <FormItem class='loginFrame-form-blockFlow' name='blockFlow'>
                    <AboutMockFlow
                        moveSuccess={moveSuccess}
                        moveError={moveError}
                        params={state.errorMessage}
                        moveInit={moveInit}
                    />
                  </FormItem> : null
            }
            {
              verificationCodeEnable === true && state.verificationCodeType === 'slider' ?
                  // state.isAllow === 'Yes'?
                  <ImageFlow
                      ref={childRef}
                      style={{
                        position: 'absolute',
                        top: ' -6px',
                        zIndex: '100',
                        left: ' 47px',
                        // display:'block',
                        padding: '12px 12px 9px 12px',
                        display: showDown ? 'block' : 'none',
                        background: '#FFFFFF',
                        // boxShadow: '0px 5px 5px #c8c8c8',
                        boxShadow: ' 0px 2px 9px 0px rgba(0,0,0,0.21)',
                        borderRadius: '4px'
                      }}
                      flowSuccess={flowSuccess}
                      flowError={flowError}
                      flowCancel={flowCancel}
                      getTimesTamp={getTimesTamp}
                  /> : null
            }
            <FormItem
                name='operate'
                class='loginFrame-operate'
            >
              <span id='resultlog'/>
            
            </FormItem>
            <FormItem name='loginSubmit'>
              <Button type='primary' htmlType='submit' onClick={submit} class='loginFrame-button'>
                {langData.base.appframe.login.login}
              </Button>
            </FormItem>
          </Form>
        </div>
        
      </div>
  )
}
</script>



<style lang='less'>
@import url('./style/index.less');
</style>

