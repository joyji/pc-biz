<template>
  <component :is='renderLoginBiz'/>
</template>
<script lang='jsx' setup>
import {I18N} from '@amix/tools'
import login from '@/apis/login'


let _this  = getCurrentInstance().proxy

const loadState = ref(false)
const langeType = ref(I18N.lang)

onMounted(() => {
  document.addEventListener('keyup', function (e) {
    if (e.keyCode === 13) {
      const submitButton = document.getElementById('submit')
      submitButton.click()
    }
  })
})

const submit = async () => {
  loadState.value = true
  const inputSelector = document.querySelectorAll('input');
  const rememberMe = false
  const iv = Math.uuid(16)
  const param = {
    username: inputSelector[0].value,
    password: inputSelector[1].value,
    rememberMe,
    language: ''
  }
  // catch已经在基础框架层处理
  const loginResult = await login(param)
  if (loginResult.code === '2000') {
    this.props.history.replace('/');
  } else if (loginResult.code === '1001') {
    const submitButton = document.getElementById('submit');
    const resultElement = document.getElementById('result');
    submitButton.className = 'loginBtn-active';
    resultElement.style.display = 'inline-block';
    resultElement.textContent = langData.base.appframe.login.emptyValueError;
  } else {
    const resultElement = document.getElementById('result');
    const submitButton = document.getElementById('submit');
    resultElement.style.display = 'inline-block';
    resultElement.textContent = langData.base.appframe.login.loginError;
    submitButton.className = 'loginBtn-active';
  }
  loadState.value = false
}

const openNewPage = () => {
  const param = {
    noMenu: true,
    noLogin: true
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(param)))
  window.open(
      _this.$rest.getLocationURL(`/Person/ModifyPassword/?${paramStr}`)
  )
}

const langeChange = (flag) => {
  const value = flag ? 'zhCN' : 'en'
  langeType.value = value
  I18N.switchLang(value)
  loadState.value = true
  setTimeout(() => {
    loadState.value = false
  })
}

const onFinish = (values) => {
  console.log(values)
}
const onFinishFailed = (errorInfo) => {
  console.log('errorInfo', errorInfo)
}

const renderLoginBiz = () => {
  return (
      <div class='demo-container'>
        <div class='demo-container-bg'></div>
        <div class='demo-container-lines'></div>
        <div class='demo-container-left'>
          <div class='demo-container-left-top'>
            <span class='demo-container-left-top-leftIcon'></span>
            <span class='demo-container-left-top-leftSetting'></span>
            <span class='demo-container-left-top-leftService'></span>
          </div>
          <div class='demo-container-left-header' style={{width: langeType.value === 'en' ? '100%' : '80%'}}>
            <div>{langData.base.appframe.login.app_2_slogan_1}</div>
            <div>{langData.base.appframe.login.app_2_slogan_2}</div>
          </div>
          <Form
              class='demo-container-left-form'
              onFinish={submit}
              onFinishFailed={onFinishFailed}
          >
            <FormItem
                name={'usename'}
                rules={[{required: true, message: `${langData.base.appframe.login.accountPlaceholder}`}]}
            >
              <div class='login-user-line1'>
                <span class='customer-icon'/>
                <Input
                    class='login-user'
                    placeholder={langData.base.appframe.login.accountPlaceholder}
                    bordered={false}
                    allowClear
                />
              </div>
            </FormItem>
            <FormItem
                name={'password'}
                rules={[{required: true, message: `${langData.base.appframe.login.passwordPlaceholder}`}]}
            >
              <div class='login-user-line2'>
                <span class='password-icon'/>
                <Input
                    class='login-password'
                    type='password'
                    placeholder={langData.base.appframe.login.passwordPlaceholder}
                    bordered={false}
                />
              </div>
            </FormItem>
            <FormItem
                name='operate'
                class='demo-container-left-form-operate'
            >
              <Switch
                  class={langeType.value === 'en' ? 'login-switch-en' : 'login-switch'}
                  size='small'
                  checkedChildren='中'
                  unCheckedChildren='En'
                  defaultChecked={langeType.value !== 'en'}
                  onChange={langeChange}
              />
            </FormItem>
            <FormItem name='loginSubmit'>
              <Button
                  type='primary'
                  htmlType='submit'
                  class='login-button'
                  loading={loadState.value}
              >
                {langData.base.appframe.login.login}
              </Button>
            </FormItem>
          </Form>
          <div class='demo-container-left-bottomLogo'>
            <span class='demo-container-left-bottomLogo-line'></span>
            <span class='demo-container-left-bottomLogo-footerContent'>
              Copyright ©2000-2025 AMIX all rights reserved
            </span>
          </div>
        </div>
        <div class='demo-container-right'></div>
      </div>
  )
}
</script>
<style lang='less'>
@import url('./style/index.less');
</style>
