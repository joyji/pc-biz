<template>
  <component :is="renderSystemMessage"/>
</template>
<script lang="jsx" setup>
import {Button, Notify} from "@amix/components";


let _this  = getCurrentInstance().proxy
const sendSystemMessage = ({
                             method
                           }) => {
  _this.$rest.post(`/showcase/SystemMessageControllerDemo/${method}`).then(() => {
    Notify.success('发送成功');
  }).catch((err) => {
    Notify.error(`发送失败:${err.message}`);
  })
}

const renderSystemMessage = () => {
  return (
      <div class={'amix-system-message-demo'}>
        <Button onClick={() => {
          sendSystemMessage({
            method: 'testSend',
          });
        }}>
          发送系统消息
        </Button>
        <Button onClick={() => {
          sendSystemMessage({
            method: 'testSendByTemplate',
          });
        }}>
          模板发送系统消息
        </Button>
      </div>
  )
}
</script>
<style lang="less">
@import './style/index.less';
</style>
