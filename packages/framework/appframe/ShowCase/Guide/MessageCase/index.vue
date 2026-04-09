<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2023-12-07 18:53:03
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:消息及交互
-->
<template>
  <component :is="_renderMessageCase"/>
</template>
<script lang="jsx" setup>
import {Button} from 'ant-design-vue'
import HelloWord from '../HelloWord'


const ButtonGroup = Button.Group
let _this  = getCurrentInstance().proxy

const openNotice = (type, content, title) => {
  switch (type) {
    case 'info':
      _this.$Notify.info(content, title)
      break
    case 'success':
      _this.$Notify.success(content, title)
      break
    case 'warn':
      _this.$Notify.warn(content, title)
      break
    case 'error':
      _this.$Notify.error(content, title)
      break
  }
}

const openNoticeCustomize1 = () => {
  _this.$Notify.info(<div style={{
    fontSize: '18px',
    color: '#FF0000'
  }}>{langData.base.appframe.showCase.thisPass}</div>, <span
      style={{
        fontSize: '14px',
        color: '#0000FF'
      }}>{langData.base.appframe.showCase.customizeTheTitleOfTheHead}</span>)
}

const openNoticeCustomize2 = () => {
  _this.$Notify.open(langData.base.appframe.showCase.messageNotCloseAuto, langData.base.appframe.showCase.prompt, 0)
}

const openMessage = (type, content) => {
  switch (type) {
    case 'info':
      _this.$Message.info(content)
      break
    case 'success':
      _this.$Message.success(content)
      break
    case 'warn':
      _this.$Message.warn(content)
      break
    case 'error':
      _this.$Message.error(content)
      break
    case 'loading':
      const hide = _this.$Message.loading(content, 0)
      const {langData} = props
      setTimeout(() => {
        hide()
        _this.$Message.info(langData.base.appframe.showCase.setTo)
      }, 2500)
      break
  }
}

const openMessageByDuration = (content) => {
  _this.$Message.info(content, 10)
}

const openModalAlert = (type, message, title) => {
  _this.$Modal[type]({
    title,
    content: message
  })
}

const openModalAlertCustomize1 = () => {
  _this.$Modal.info({
    title: <span
        style={{
          fontSize: '14px',
          color: '#0000FF'
        }}>{langData.base.appframe.showCase.customizeTheTitleOfTheHead}</span>,
    content: <div style={{
      fontSize: '18px',
      color: '#FF0000'
    }}>{langData.base.appframe.showCase.thisPass}</div>,
    okText: langData.base.appframe.showCase.good,
    okType: 'danger'
  })
}
const openModalAutoClose = () => {
  const modal = _this.$Modal.success({
    title: langData.base.appframe.showCase.closeDialogBoxAutomatically,
    content: langData.base.appframe.showCase.modalDialogWillBe
  })

  setTimeout(() => modal.destroy(), 5000)
}

const showConfirm = () => {
  _this.$Modal.confirm({
    title: langData.base.appframe.showCase.operateConfirm,
    content: langData.base.appframe.showCase.areYouSureYouWantThisOperation,
    onOk() {
      _this.$Notify.success(langData.base.appframe.showCase.youIdentified, langData.base.appframe.showCase.confirmOperationHints)
    },
    onCancel() {
      _this.$Notify.info(langData.base.appframe.showCase.youGivedUp, langData.base.appframe.showCase.cancelOperationHints)
    }
  })
}

const showConfirmCustomize = () => {
  _this.$Modal.confirm({
    title: langData.base.appframe.showCase.operateConfirm,
    content: langData.base.appframe.showCase.areYouSureYouWantThisOperation,
    okText: langData.base.appframe.showCase.imSureToDoSo,
    okType: 'danger',
    cancelText: langData.base.appframe.showCase.giveUp,
    onOk() {
      _this.$Notify.success(langData.base.appframe.showCase.youIdentified, langData.base.appframe.showCase.confirmOperationHints)
    },
    onCancel() {
      // const {langData} = this.props;
      _this.$Notify.info(langData.base.appframe.showCase.youGivedUp, langData.base.appframe.showCase.cancelOperationHints)
    }
  })
}

const popConfirm = () => {
  _this.$Notify.success(langData.base.appframe.showCase.confirmOperation)
}

const popCancel = () => {
  _this.$Notify.error(langData.base.appframe.showCase.giveUpTheOperation)
}

const simpleModal = () => {
  _this.$openModal(
      <div>
        <div>{langData.base.appframe.showCase.thisIsFoundationSimplestDialogBox}</div>
        <Divider dashed/>
        <div><HelloWord/></div>
      </div>
  )
}

const defaultButtonModal = () => {
  _this.$openModal(
      <div>
        <div>{langData.base.appframe.showCase.withDefaultButtonDialog}</div>
        <Divider dashed/>
        <div><HelloWord/></div>
      </div>
      , {
        defaultButton: true,
        onOk(modal, component) {
          // const {langData} = this.props;
          _this.$Notify.success(langData.base.appframe.showCase.youClickOnConfirm)
          modal.close()
        },
        onCancel(modal, component) {
          // const {langData} = this.props;
          _this.$Notify.error(langData.base.appframe.showCase.youClickOnCancel)
        }
      })
  // console.log(ref);
}

const customizeModal = () => {
  const do1 = (modal) => {
    _this.$Message.error(langData.base.appframe.showCase.youClickOnCancel)
    modal.close()
  }
  const do2 = (modal) => {
    _this.$Message.success(langData.base.appframe.showCase.youClickOnConfirm)
    modal.close()
  }

  const ref = _this.$openModal(
      <div>
        <div>{langData.base.appframe.showCase.customTitleAndButtonDialogBox}</div>
      </div>
      , {
        title: <div><Icon type='info'/>&nbsp;<span style={{
          fontSize: '14px',
          color: '#00FF00'
        }}>{langData.base.appframe.showCase.thisCustomDialogTitle}</span></div>,
        footer: [
          <Button key="back"
                  onClick={() => do1(ref)}>{langData.base.appframe.showCase.cancel}</Button>,
          <Button key="submit" onClick={() => do2(ref)}
                  type="primary">{langData.base.appframe.showCase.ok}</Button>
        ]
      })
  console.log(ref)
}

const dataListInModal = () => {
  let voList
  const ref = _this.$openModal(
      <div style={{height: 600}}>
        <DataTable
            dataFormId="demo-BeanPersonList"
            params={{code: 'BeanPersonList'}}
            formReady={(table) => {
              voList = table
            }}
        />
      </div>
      , {
        title: langData.base.appframe.showCase.openTheDataList,
        defaultButton: true,
        onOk(modal, component) {
          const row = voList.getSelectedRow()
          row && _this.$Message.info(row.name)
          modal.close()
        },
        onCancel(a, b) {
        }
      })
  console.log(ref)
}

const _renderMessageCase = () => {
  return (
      <Row gutter={0} style={{marginLeft: 10}}>
        <Col span={8}>
          <h3>{langData.base.appframe.showCase.prompt}</h3>
          <h4>{langData.base.appframe.showCase.notification}</h4>
          <div>
            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => openNotice('info', langData.base.appframe.showCase.generalInformationFeedbackMessage)}>{langData.base.appframe.showCase.generalInformation}</Button>
              <Button type="primary"
                      onClick={() => openNotice('success', langData.base.appframe.showCase.successfulFeedbackMessage)}>{langData.base.appframe.showCase.success}</Button>
              <Button type="primary"
                      onClick={() => openNotice('warn', langData.base.appframe.showCase.warningFeedbackMessage)}>{langData.base.appframe.showCase.warning}</Button>
              <Button type="primary"
                      onClick={() => openNotice('error', langData.base.appframe.showCase.errorFeedbackMessage)}>{langData.base.appframe.showCase.error}</Button>
            </ButtonGroup>

            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => openNotice('info', langData.base.appframe.showCase.hereIsTheMessageContent, langData.base.appframe.showCase.hereIsNewsHeadlines)}>{langData.base.appframe.showCase.defineMessageHeader}</Button>
              <Button type="primary"
                      onClick={() => openNoticeCustomize1()}>{langData.base.appframe.showCase.useDom}</Button>
            </ButtonGroup>

            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => openNotice('info', langData.base.appframe.showCase.hereIsTheMessageContent, langData.base.appframe.showCase.hereIsNewsHeadlines)}>{langData.base.appframe.showCase.defineMessageHeader}</Button>
              <Button type="primary"
                      onClick={() => openNoticeCustomize1()}>{langData.base.appframe.showCase.useDom}</Button>
              <Button type="primary"
                      onClick={() => openNoticeCustomize2()}>{langData.base.appframe.showCase.notShutDownAutomatically}</Button>
            </ButtonGroup>

          </div>
          <h4>{langData.base.appframe.showCase.globalPrompt}</h4>
          <div>
            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => openMessage('info', langData.base.appframe.showCase.generalInformationFeedbackMessage)}>{langData.base.appframe.showCase.general}</Button>
              <Button type="primary"
                      onClick={() => openMessage('success', langData.base.appframe.showCase.successfulFeedbackMessage)}>{langData.base.appframe.showCase.success}</Button>
              <Button type="primary"
                      onClick={() => openMessage('warn', langData.base.appframe.showCase.warningFeedbackMessage)}>{langData.base.appframe.showCase.warning}</Button>
              <Button type="primary"
                      onClick={() => openMessage('error', langData.base.appframe.showCase.errorFeedbackMessage)}>{langData.base.appframe.showCase.error}</Button>
            </ButtonGroup>

            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => openMessage('loading', langData.base.appframe.showCase.loadInTheFeedbackMessage)}>{langData.base.appframe.showCase.loading}</Button>
            </ButtonGroup>

            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => openMessageByDuration(langData.base.appframe.showCase.successfulFeedbackMessage)}>{langData.base.appframe.showCase.secondsLaterDisappear}</Button>
            </ButtonGroup>
          </div>
        </Col>
        <Col span={8}>
          <h3>{langData.base.appframe.showCase.interactiveDialog}</h3>
          <h4>{langData.base.appframe.showCase.messageBox}</h4>
          <div>
            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => openModalAlert('info', langData.base.appframe.showCase.message + langData.base.appframe.showCase.general)}>{langData.base.appframe.showCase.general}</Button>
              <Button type="primary"
                      onClick={() => openModalAlert('success', langData.base.appframe.showCase.success)}>{langData.base.appframe.showCase.success}</Button>
              <Button type="primary"
                      onClick={() => openModalAlert('warn', langData.base.appframe.showCase.message + langData.base.appframe.showCase.warning)}>{langData.base.appframe.showCase.warning}</Button>
              <Button type="primary"
                      onClick={() => openModalAlert('error', langData.base.appframe.showCase.message + langData.base.appframe.showCase.error)}>{langData.base.appframe.showCase.error}</Button>
            </ButtonGroup>
            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => openModalAlertCustomize1()}>{langData.base.appframe.showCase.defineTitleAndContent}</Button>
              <Button type="primary"
                      onClick={() => openModalAutoClose()}>{langData.base.appframe.showCase.secondsThenShutDownAutomatically}</Button>
            </ButtonGroup>
          </div>
          <h4>{langData.base.appframe.showCase.confirmationBox}</h4>
          <div>
            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => showConfirm()}>{langData.base.appframe.showCase.default}</Button>
              <Button type="primary"
                      onClick={() => showConfirmCustomize()}>{langData.base.appframe.showCase.customStyle}</Button>
            </ButtonGroup>
            <ButtonGroup>
            </ButtonGroup>
          </div>
          <h4>{langData.base.appframe.showCase.bubbleConfirmationBox}</h4>
          <div>
            <Popconfirm title={langData.base.appframe.showCase.sureDelete}
                        onConfirm={() => popConfirm()}
                        onCancel={() => popCancel()}
                        okText={langData.base.appframe.showCase.ok}
                        cancelText={langData.base.appframe.showCase.giveUp}>
              <Button type="primary">{langData.base.appframe.showCase.delete}</Button>
            </Popconfirm>
          </div>
        </Col>
        <Col span={8}>
          <h3>{langData.base.appframe.showCase.interactiveDialog}</h3>
          <h4>{langData.base.appframe.showCase.popUpSelectedBox}</h4>
          <div>
            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => simpleModal()}>{langData.base.appframe.showCase.Simplest}</Button>
              <Button type="primary"
                      onClick={() => defaultButtonModal()}>{langData.base.appframe.showCase.withDefaultButton}</Button>
            </ButtonGroup>
            <ButtonGroup class={'BtnGroup_block'}>
              <Button type="primary"
                      onClick={() => customizeModal()}>{langData.base.appframe.showCase.customTitleAndButton}</Button>
            </ButtonGroup>

          </div>
        </Col>
      </Row>
  )
}
</script>
<style lang="css">
@import url('./index.css');
</style>
