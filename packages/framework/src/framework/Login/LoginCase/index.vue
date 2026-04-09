<template>
  <component :is='render'/>
</template>

<script lang='jsx' setup>
import {I18N} from '@amix/tools'
import login from '@/apis/login'
import {Carousel} from 'ant-design-vue'

const langType = ref(I18N.lang)

const submit = async () => {
  const inputSelector = document.querySelectorAll('input');
  const rememberMe = false
  const param = {
    username: inputSelector[3].value,
    password: inputSelector[4].value,
    rememberMe,
    language: ''
  }

  const loginResult = await login(param)
  if (loginResult.code === '2000') {
    // 重定向到首页
    window.location.replace('/');
  } else if (loginResult.code === '1001') {
    const submitButton = document.getElementById('submit');
    const receriveElement = document.getElementById('recerive');
    submitButton.className = 'loginBtn-active';
    receriveElement.style.display = 'inline-block';
    receriveElement.textContent = langData.base.appframe.login.emptyValueError;
  } else {
    const receriveElement = document.getElementById('recerive');
    const submitButton = document.getElementById('submit');
    receriveElement.style.display = 'inline-block';
    receriveElement.textContent = langData.base.appframe.login.loginError;
    submitButton.className = 'loginBtn-active';
  }
}

const langeChange = flag => {
  const value = flag ? 'zhCN' : 'en'
  langType.value = value
  I18N.switchLang(value)
}

const render = () => {
  return (
      <div class='loginCase-container'>
        <div class='loginCase-container-box'>
          <div class='loginCase-container-box-left'>
            <div class='loginCase-Icon'/>
            <div class='loginCase-setting'/>
            <div class='loginCase-service'/>
          </div>
          <div class='loginCase-container-box-title'>
            <div class='loginCase-container-box-title-header'>
              <div>{langData.base.appframe.login.app_2_slogan_1}</div>
              <div>{langData.base.appframe.login.app_2_slogan_2}</div>
            </div>
            <div class='loginCase-container-box-title-chart'>
              <Carousel autoplay={true}>
                <div className='carousel-one'>
                  <img src={require('./style/backgroundX.png')}/>
                </div>
                <div className='carousel-two'>
                  <img src={require('./style/backgroundY.png')}/>
                </div>
                <div className='carousel-three'>
                  <img src={require('./style/backgroundX.png')}/>
                </div>
                <div className='carousel-four'>
                  <img src={require('./style/backgroundZ.png')}/>
                </div>
              </Carousel>
            </div>
          </div>
          <div class='loginCase-container-box-right'>
            <div class='boxRight-top'>
              <div class='right-icon'/>
            </div>
            <Form class='loginCase-form' onFinish={submit}>
              <FormItem
                  name='username'
                  rules={[
                    {
                      required: true,
                      message: `${langData.base.appframe.login.accountPlaceholder}`
                    }
                  ]}
              >
                <Input placeholder={langData.base.appframe.login.accountPlaceholder} allowClear/>
              </FormItem>
              <FormItem
                  name='password'
                  rules={[
                    {
                      required: true,
                      message: `${langData.base.appframe.login.passwordPlaceholder}`
                    }
                  ]}
              >
                <Input type='password' placeholder={langData.base.appframe.login.passwordPlaceholder}/>
              </FormItem>
              <FormItem name='operate' class='loginCase-operate'>
                <span id='recerive'/>
                {/* <a class="loginCase-forgot" href="">{langData.base.appframe.login.forgetPassword}</a> */}
                <Switch
                    class={langType.value === 'en' ? 'loginCase-switch-en' : 'loginCase-switch'}
                    size='small'
                    checkedChildren='中'
                    unCheckedChildren='En'
                    defaultChecked={lang !== 'en'}
                    onChange={langeChange}
                />
              </FormItem>
              <FormItem name='loginSubmit'>
                <Button type='primary' htmlType='submit' class='loginCase-button'>
                  {langData.base.appframe.login.login}
                </Button>
              </FormItem>
            </Form>
            <div id='loginCasefooter'>Copyright ©2000-2025 AMIX all rights reserved</div>
          </div>
        </div>
      </div>
  )
}
</script>

<style lang='less'>
@import url('./style/index.less');
</style>
