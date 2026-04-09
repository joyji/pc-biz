<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2023-12-07 18:52:27
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:全局对象注入
-->
<template>
  <component :is="_renderAnnotationCase"/>
</template>
<script lang="jsx" setup>
import HelloWord from '../HelloWord'


let _this  = getCurrentInstance().proxy

const doLoading = () => {
  _this.$openLoading(langData.base.appframe.showCase.dataIsLoaded)
  setTimeout(() => {
    _this.$closeLoading()
  }, 1000)
}
const doOpenTab = () => {
  _this.$flexTabs.open(langData.base.appframe.showCase.caseTab, 'ShowCase/Guide/HelloWord', {title: `--->>>${langData.base.appframe.showCase.thisIsPassParameters}<<<---`})
}
const doOpenModal = () => {
  const ref = _this.$openModal(
      <div style={{height: 600}}>
        <HelloWord/>
        {/* <div>jsxlangData.base.appframe.showCase.null</div> */}
      </div>
      , {
        title: langData.base.appframe.showCase.caseDialog,
        defaultButton: true
        // top: 300,
        // bodyStyle: {
        //     backgroundColor: '#efe'
        // },
        // onCancel: (modal, component) => {
        //     console.log(modal, component);
        // },
        // onOk: (modal, component, instance) => {
        //     console.log(modal, component, instance);
        // }
      })
  // ref.btns.setLoading(true);
  // ref.btns.setDisabled(true);
  // ref.btns.setCancelBtn(true);
  setTimeout(() => {
    ref.close()
    // ref.btns.setLoading(true);
    // ref.btns.setDisabled(false);
    // ref.btns.setCancelBtn(false);
  }, 2000)
}
const doGetParam = () => {
  const data = {
    params: _this.$params,
    param: _this.$param
  }
  _this.$Notify.info(JSON.stringify(data))
}
const doRefresh = () => {
  _this.$flexTabs.refresh(_this.$params.value.__id)
}
const doRest = () => {
  _this.$rest.get('/showcase/RestControllerDemo/now')
      .then((data) => {
        _this.$Notify.info(data)
      })
}
const doGetUser = () => {
  _this.$rest.get('/showcase/RestControllerDemo/sessionUser')
      .then((user) => {
        if (user.id) {
          _this.$Notify.info(`${user.code}-${user.name}`)
        } else {
          _this.$Notify.warn(langData.base.appframe.showCase.notGetUserInformation)
        }
      })
}

const _renderAnnotationCase = () => {
  return (
      <Row gutter={10} style={{marginLeft: 10}}>
        <div style={{color: 'red', fontSize: 16}}>
        </div>
        <Col span={6}>
          <div><a onClick={doLoading}>{langData.base.appframe.showCase.loading}</a></div>
          <div><a onClick={doOpenTab}>{langData.base.appframe.showCase.openTab}</a></div>
          <div><a onClick={doOpenModal}>{langData.base.appframe.showCase.openModalDialog}</a></div>
          <div><a onClick={doGetParam}>{langData.base.appframe.showCase.obtainParameter}</a></div>
          <div><a onClick={doRefresh}>{langData.base.appframe.showCase.refreshCurrentPage}</a></div>
          <div><a onClick={doRest}>{langData.base.appframe.showCase.request}</a></div>
          <div><a onClick={doGetUser}>{langData.base.appframe.showCase.takeLoggedInUser}</a></div>
        </Col>
        <Col span={6}/>
        <Col span={6}/>
        <Col span={6}/>
      </Row>
  )
}
</script>
<style lang="">

</style>
