<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {Collapse, Descriptions, PageHeader, Select, Spin, Tag} from 'ant-design-vue';
import {cache} from '@amix/tools';
import URITemplate from 'urijs/src/URITemplate';
import axios from 'axios';
import config from '../../../../src/lib/config';
import Qs from 'qs';
import HttpResult from './HttpResult';
import DataValue from './DataValue';


const {Panel} = Collapse;

let _this  = getCurrentInstance().proxy
const props = defineProps({})

const state = reactive({
  dataSource: {},
  width: 'auto',
  height: 'auto',
  spinning: true,
})

onMounted(() => {
  axios.get(`${config.baseUrl}/restful/api/docs`, {
    headers: {'X-SESSION-TOKEN': cache.getSessionId()}
  })
      .then((result) => {
        state.dataSource = result.data
        state.spinning = false
      })
      .catch(err => console.log(err))
})

const getColor = (method) => {
  const methodName = method.toUpperCase();
  if (methodName === "GET") {
    return '#F53D3D';
  } else if (methodName === "POST") {
    return '#A1D910';
  } else if (methodName === "HEAD") {
    return '#722ED1';
  } else if (methodName === "PUT") {
    return '#FF9900';
  } else if (methodName === "PATCH") {
    return '#EBCC09';
  } else if (methodName === "DELETE") {
    return '#EB2E95';
  } else if (methodName === "OPTIONS") {
    return '#13BEDE';
  } else if (methodName === "TRACE") {
    return '#0E6650';
  } else {
    return 'black';
  }
}

const getBgColor = (method) => {
  const methodName = method.toUpperCase();
  if (methodName === "GET") {
    return 'rgba(255, 45, 81, 0.06)';
  } else if (methodName === "POST") {
    return 'rgba(161, 217, 16, 0.06)';
  } else if (methodName === "HEAD") {
    return 'rgba(114, 46, 209, 0.06)';
  } else if (methodName === "PUT") {
    return 'rgba(255, 153, 0, 0.06)';
  } else if (methodName === "PATCH") {
    return 'rgba(235, 204, 9, 0.06)';
  } else if (methodName === "DELETE") {
    return 'rgba(235, 46, 149, 0.06)';
  } else if (methodName === "OPTIONS") {
    return 'rgba(19, 190, 222, 0.06)';
  } else if (methodName === "TRACE") {
    return 'rgba(14, 102, 80, 0.06)';
  } else {
    return 'rgba(0, 0, 0, 0.06)';
  }
}

const renderHeader = (data, index) => {
  const {method, path, summary, produces, methodSignature} = data;
  return (
      <div>
        <div style={{display: 'flex', alignItems: 'center', height: '36px'}}>
          <div style={{
            width: '73%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingLeft: '40px'
          }}>
            <div>
              <Tag color={getColor(method)}>{method}</Tag>
              <span style={{marginLeft: '20px'}}>{path}</span>
            </div>
            <span>
                {summary && <Tag color="magenta">{summary}</Tag>}
            </span>
          </div>
          <div style={{
            width: '13.5%',
            display: 'flex',
            alignItems: 'center',
            marginLeft: '6px',
            borderLeft: '1px solid #E8E8E8',
            borderRight: '1px solid #E8E8E8'
          }} onClick={e => e.stopPropagation()}>
            <Select
                defaultValue="*/*"
                onSelect={(value, com) => handleSelectChange(value, com, methodSignature)}
                className="site-page-header-select"
                getPopupContainer={node => node.parentNode}
            >
              {produces?.map(p => (
                  <Select.Option key={Math.uuid() + 'select'} value="*/*">{p}</Select.Option>
              ))}
            </Select>
          </div>
          <div style={{
            width: '13%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: '30px'
          }}>
            <a onClick={(e) => trySend(e, data, index)}>Try Send</a>
          </div>
        </div>
      </div>
  )
}

const handleSelectChange = (value, com, methodSignature) => {
  _this[`selectValue${methodSignature}`] = value
}

const headersReady = (headsForm) => {
  _this.headsForm = headsForm;
}

/**
 * 获取请求头
 */
const getRequestHeaders = () => {
  const fun = (resolve, reject) => {
    if (_this.headsForm) {
      _this.headsForm.getFormData().then((data) => {
        resolve(data)
      }).catch((error, value) => {
        if (error) {
          reject(error);
        }
      })
    } else {
      resolve({});
    }
  }
  return new Promise(fun);
}

const widthChange = (width, height) => {
}

const trySend = (e, data, index) => {
  // 阻止点击事件冒泡
  e.stopPropagation()
  const {path, method, requestMessage, methodSignature} = data;
  const {parameters} = requestMessage;
  getRequestHeaders()
      .then((requestHeaders) => {

        const axiosInst = axios.create();
        axiosInst.interceptors.request.use(function (config) {
          const {headers} = config;
          requestHeaders && Object.keys(requestHeaders).forEach((headerName) => {
            if (!Object.keys(headers).some((other) => other.toUpperCase() === headerName.toUpperCase())) {
              headers[headerName] = requestHeaders[headerName];
            }
          })
          return config;
        }, function (error) {
          return Promise.reject(error);
        });

        // uri转换
        const pathVariable = {};
        parameters && parameters.filter(item => item && item.parameterType === 'path').map(item => Object.assign(pathVariable, {[item.name]: item.value}))
        const uriTemplate = new URITemplate(path).expand(pathVariable)
        const queryParameter = {};
        parameters && parameters.filter(item => item && item.parameterType === 'query').map(item => {
              if (item.dataType === 'map' && item.inline) {
                item.value && Object.keys(item.value).forEach((key, index, array) => {
                  Object.assign(queryParameter, {[key]: item.value[key]})
                })
              } else {
                Object.assign(queryParameter, {[item.name]: item.value})
              }
            }
        )
        let payload = {}
        parameters && parameters.filter(item => item && item.parameterType === 'body').map(item => {
          if (item.inline) {
            if (item.dataType === 'list') {
              payload = item.value;
            } else if (item.dataType === 'map') {
              item.value && Object.keys(item.value).forEach((key, index, array) => {
                Object.assign(payload, {[key]: item.value[key]})
              })
            }
          } else {
            Object.assign(payload, {[item.name]: item.value})
          }
        })
        const formData = new FormData();
        // parameters && parameters.filter(item => item.dataType === 'file').forEach(item => { item['value'].forEach(file => { formData.append('file', file) }) });
        parameters && parameters.filter(item => item.parameterType === 'form').forEach(item => {
          if (item.dataType === 'map' && item.inline) {
            item.value && Object.keys(item.value).forEach((key, index, array) => {
              formData.append(key, item.value[key])
            })
          } else {
            // formData.append(item['name'], item['value']);
            if (item.dataType === 'file') {
              item.value.forEach(file => {
                formData.append('files', file);
              })
            } else {
              formData.append(item.name, item.value);
            }

          }
        });
        if (parameters && parameters.some(param => param.parameterType === 'form')) {

          axiosInst({
            url: `${config.baseUrl}${uriTemplate}`,
            method,
            // transformRequest: [function (data, headers) {
            //     return data;
            // }],
            headers: {'X-SESSION-TOKEN': cache.getSessionId()},
            data: formData,
            params: queryParameter
          }).then(result => {
            _this[`${methodSignature}`].setResult(result)
          }).catch((e) => {
            _this[`${methodSignature}`].setResult(e.response)
          })
        } else
            // (parameters && parameters.some(param => param.parameterType === 'form') )
        {
          axiosInst({
            url: `${config.baseUrl}${uriTemplate}`,
            method,
            headers: {
              'Content-Type': 'application/json;charset=utf-8',
              'X-SESSION-TOKEN': cache.getSessionId(),
              'Accept': _this[`selectValue${methodSignature}`] || '*/*'
            },
            params: queryParameter,
            data: payload,
            paramsSerializer: function (params) {
              return Qs.stringify(params, {arrayFormat: 'comma'})
            },
          }).then(result => {
            _this[`${methodSignature}`].setResult(result)
          }).catch((e) => {
            _this[`${methodSignature}`].setResult(e.response)
          })
        }
      })
      .catch((errors) => {
        Message.error('出错了')
        // nop
      })

  // {
  //     rest.restAjax(uriTemplate, method, queryParameter)
  //         .then((result) => {
  //             _this[`responseInfo${index}`].setResult(result)
  //         })
  //         .catch((e) => {
  //             _this[`responseInfo${index}`].setResult(e)
  //         })
  // }
}

const handleValueChange = (record, value) => {
  record.value = value;
}

const tableSelect = (value, com, item) => {
  state[`resMessage${item.methodSignature}`] = value
}

const renderResponseMessage = (item) => {
  const resMessage = state[`resMessage${item.methodSignature}`];
  if (resMessage === 'jsonSchema' || !resMessage) {
    return <span>{item.responseMessage.jsonSchema}</span>
  } else if (resMessage === 'example value') {
    return <span>{item.responseMessage.exampleValue}</span>
  }
}


const render = () => {
  const {host, port, schema, serverContext, apiInfos} = state.dataSource;

  return (
      <div>
        <Spin spinning={state.spinning}>
          <PageHeader
              className="site-page-header"
              title="Restful"
              subTitle="restful api online"
          >
            <Descriptions size="large" column={4}>
              <Descriptions.Item label="协议">{schema}</Descriptions.Item>
              <Descriptions.Item label="主机">{host}</Descriptions.Item>
              <Descriptions.Item label="端口">{port}</Descriptions.Item>
              <Descriptions.Item label="上下文">{serverContext}</Descriptions.Item>
            </Descriptions>
            <Collapse bordered={false}
                      expandIcon={({isActive}) => isActive ?
                          <Icon type="minus" style={{fontSize: '18px', marginTop: '2px'}}/> :
                          <Icon type="plus" style={{fontSize: '18px', marginTop: '2px'}}/>}>
              {
                apiInfos && Object.entries(apiInfos).map((item, index, array) => {
                  const className = item[0];
                  const apiInfoArray = item[1];
                  return (
                      <Panel header={className} key={`panel${index}`} showArrow={true}>
                        <Collapse bordered={false}>
                          {
                            apiInfoArray.length > 0 && apiInfoArray.map((item, apiIndex) => {
                              return (
                                  <Collapse.Panel key={apiIndex + item.methodSignature}
                                                  header={renderHeader(item, apiIndex)}
                                                  style={{backgroundColor: getBgColor(item.method)}}
                                                  className={'site-page-header-innerPanel'}
                                  >
                                    <table className={'site-page-header-table'}>
                                      <thead className={'site-page-header-table-thead'}>
                                      <tr>
                                        <th style={{width: '87%'}} colSpan={4}>{item.methodSignature}</th>
                                        <th style={{width: '13%'}}>{item.deprecated ?
                                            <Tag color='#F53D3D'>deprecated</Tag> :
                                            <Tag color="#A1D910">running</Tag>}</th>
                                      </tr>
                                      {!(!item.requestMessage.parameters || item.requestMessage.parameters.length === 0) &&
                                      <tr>
                                        <th style={{width: '16%'}}>参数</th>
                                        <th style={{width: '40%'}}>Value</th>
                                        <th style={{width: '16%'}}>描述</th>
                                        <th style={{width: '13%'}}>数据类型</th>
                                        <th style={{width: '13%'}}>参数</th>
                                      </tr>

                                      }
                                      </thead>
                                      <tbody className={'site-page-header-table-tbody'}>
                                      {item.requestMessage && item.requestMessage.parameters &&
                                      item.requestMessage.parameters.map(p => {
                                        return <tr key={p.key}>
                                          <td style={{width: '16%'}}>{p.name}</td>
                                          <td style={{width: '40%'}}>
                                            <DataValue
                                                record={p}
                                                onChange={handleValueChange}
                                            />
                                          </td>
                                          <td style={{width: '16%'}}>{p.description}</td>
                                          <td style={{width: '13%'}}>{p.dataType}</td>
                                          <td style={{width: '13%'}}>{p.parameterType}</td>
                                        </tr>
                                      })
                                      }
                                      <HttpResult ref={instance => _this[`${item.methodSignature}`] = instance}
                                                  type="status"/>
                                      <tr className="site-page-header-table-message">
                                        <td style={{width: '16%'}}>
                                          <Select className="site-page-header-select  site-page-header-table-select"
                                                  getPopupContainer={node => node.parentNode}
                                                  onSelect={(value, com) => tableSelect(value, com, item)}
                                                  defaultValue={'jsonSchema'}
                                          >
                                            <Select.Option value="jsonSchema" key="jsonSchema">
                                              jsonSchema
                                            </Select.Option>
                                            <Select.Option value="example value" key="example value">
                                              example value
                                            </Select.Option>
                                          </Select>
                                        </td>
                                        <td style={{width: '84%'}} colSpan={4}>
                                          <div
                                              className="site-page-header-table-message-div">{renderResponseMessage(item)}</div>
                                        </td>
                                      </tr>
                                      </tbody>
                                    </table>
                                  </Collapse.Panel>
                              )
                            })
                          }
                        </Collapse>
                      </Panel>
                  )
                })
              }
            </Collapse>
          </PageHeader>
        </Spin>
      </div>
  )
}
</script>

