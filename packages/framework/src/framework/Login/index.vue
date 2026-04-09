<template>
  <component :is='renderLogin'/>
</template>
<script lang='jsx' setup>
import * as config from '@/lib/config'
import LoginFrame from './LoginFrame/index.vue'
import LoginBusiness from './LoginBusiness/index.vue'
import LoginCase from './LoginCase/index.vue'
import { GlobalConfig } from '@amix/components'

const props = defineProps({})
const attrs = useAttrs()
const state = reactive({
  loginItem: config.default.loginDefault
})
console.log(state.loginItem)

const switchLogin = (v) => {
  state.loginItem = v
}
const getDefaultLoginPage = () => {
  switch (state.loginItem) {
    case 'app_1':
      return (
          <LoginFrame
              {...props}
              {...attrs}
          />
      )
    case 'app_2':
      return (
          <LoginBusiness
              {...props}
              {...attrs}
          />
      )
    case 'app_3':
      return (
          <LoginCase
              {...props}
              {...attrs}
          />
      )
    default:
      return (
          <LoginFrame
              {...props}
              {...attrs}
          />
      )
  }
}

const _pageItems = () => {
  return [{value: 1, key: 'app_1'}, {value: 2, key: 'app_2'}, {value: 3, key: 'app_3'}]
      .map(item => {
        return (
            <span
                key={item.key}
                onClick={() => switchLogin(item.key)}
                class={state.loginItem === item.key ? 'active' : ''}
            >
          {item.value}
        </span>
        )
      })
}

const renderLogin = () => {
  return (
      <GlobalConfig config={{}}>
        {getDefaultLoginPage()}
        {/* <div className='login-container-menu'>
          {_pageItems()}
        </div> */}
      </GlobalConfig>
  )
}
</script>
<style lang='less'>
.login-container-menu {
  position: fixed;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 30px;
  height: 115px;
  top: calc(~"50% - 48px");
  right: 30px;
  z-index: 14;

  span {
    display: inline-block;
    text-align: center;
    color: #ffffff;
    height: 30px;
    line-height: 30px;
    width: 100%;
    background: #aaa;
    opacity: 0.8;
    border-radius: 100%;
    cursor: pointer;
    user-select: none;
  }

  .active {
    background: #3256E8;
  }
}
</style>
