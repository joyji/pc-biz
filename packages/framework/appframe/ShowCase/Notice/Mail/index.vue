<template>
  <component :is="renderMail"/>
</template>
<script lang="jsx" setup>

import {Button} from "@amix/components";
import MailDemoInfo from './MailDemoInfo'

let _this  = getCurrentInstance().proxy

const openMailModal = ({
                         method,
                         formReady
                       }) => {
  _this.$openModal(<MailDemoInfo formReady={formReady}/>, {
    defaultButton: true,
    okText: '发送',
    onOk: (modal, component, btn) => {
      component.voInfo.validate((err) => {
        if (!err) {
          const data = component.voInfo.getData();
          _this.$rest.post(`/showcase/MailControllerDemo/${method}`, {
            ...data,
            receiver: data.receiver.split(','),
            cc: (data.cc && data.cc.split(',')) || null,
          }).then(() => {
            _this.$Notify.success('发送成功');
            modal.close();
          }).catch((err) => {
            _this.$Notify.error(`发送失败:${err.message}`);
            btn.setLoading(false);
          })
        } else {
          btn.setLoading(false);
        }
      });

    }
  });
}
const renderMail = () => {
  return (
      <div class={'amix-mail-demo'}>
        <Button onClick={() => {
          openMailModal({
            method: 'testSendAmarsoftMail',
          });
        }}>
          纯文本邮件
        </Button>
        <Button onClick={() => {
          openMailModal({
            method: 'testSendAmarsoftMailWithImageAndAttachment',
          });
        }}>
          邮件带附件及内嵌图片
        </Button>
        <Button onClick={() => {
          openMailModal({
            method: 'testSendAmarsoftMailByTemplateCode',
          });
        }}>
          模板邮件
        </Button>
        <Button onClick={() => {
          openMailModal({
            method: 'testSendCalendarMail',
            formReady: (voInfo) => {
              voInfo.setItemVisible('startDate', true);
              voInfo.setItemRequired('startDate', true);
              voInfo.setItemVisible('endDate', true);
              voInfo.setItemRequired('endDate', true);
            }
          });
        }}>
          邮件-会议约会
        </Button>
        <Button onClick={() => {
          openMailModal({
            method: 'testSendCalendarMailWithFile',
            formReady: (voInfo) => {
              voInfo.setItemVisible('startDate', true);
              voInfo.setItemRequired('startDate', true);
              voInfo.setItemVisible('endDate', true);
              voInfo.setItemRequired('endDate', true);
            }
          });
        }}>
          邮件-会议约会带附件和内嵌图片
        </Button>
        <Button onClick={() => {
          openMailModal({
            method: 'testSendMailSchedule',
            formReady: (voInfo) => {
              voInfo.setItemVisible('cronExp', true);
              voInfo.setItemRequired('cronExp', true);
            }
          });
        }}>
          定时邮件
        </Button>
        <Button onClick={() => {
          openMailModal({
            method: 'testAsyncSendMail',
          });
        }}>
          异步邮件
        </Button>
      </div>
  )

}
</script>
<style lang="less">
@import './style/index.less';
</style>
