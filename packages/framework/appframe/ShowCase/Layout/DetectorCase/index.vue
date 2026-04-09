<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2023-12-07 18:53:23
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:业务集中检查
-->
<template>
  <component :is="_renderDetectorCase"/>
</template>
<script lang="jsx" setup>
import {Button, Collapse, Detector, Panel} from "@amix/components"


let _this  = getCurrentInstance().proxy
const detcReady = (detc) => {
  _this.detc = detc
}

const showResult = (ret) => {
  if (ret) {
    _this.$Notify.success(langData.base.appframe.showCase.checkBy)
  } else {
    _this.$Notify.error(langData.base.appframe.showCase.null)
  }
}

const openDetector = () => {
  _this.$openModal(<Detector code={'DemoCheck'} param={{objectType: 'customer', customerId: 'P001'}}
                             callback={(ret) => showResult(ret)}/>
      , {
        defaultButton: true,
        title: langData.base.appframe.showCase.riskDetection
      })
}
const doStart = () => {
  _this.detc.start()
}

const doReStart = () => {
  _this.detc.reset()
  _this.detc.start()
}

const doReset = () => {
  _this.detc.reset()
}

const doGetRet = () => {
  _this.$Notify.info(langData.base.appframe.showCase.result + _this.detc.getResult())
}

const doCallback = (ret) => {
  if (ret) {
    _this.$Notify.success(langData.base.appframe.showCase.checkBy)
  } else {
    _this.$Notify.error(langData.base.appframe.showCase.null)
  }
}

const _renderDetectorCase = () => {
  return (
      <div>
        <Row gutter={10}>
          <Col span={7} offset={1}>
            <Collapse defaultActiveKey={['byBtn']}>
              <Panel header={langData.base.appframe.showCase.throughButtonOpen} key="byBtn">
                <Button type='primary' onClick={openDetector}>{langData.base.appframe.showCase.start}</Button>
              </Panel>
            </Collapse>
          </Col>
          <Col span={15}>
            <div>
              <Button type={'primary'} class={'marginBtn'}
                      onClick={doStart}>{langData.base.appframe.showCase.start}</Button>
              <Button type={'primary'} class={'marginBtn'}
                      onClick={doReStart}>{langData.base.appframe.showCase.review}</Button>
              <Button type={'primary'} class={'marginBtn'}
                      onClick={doReset}>{langData.base.appframe.showCase.reset}</Button>
              <Button type={'primary'} class={'marginBtn'}
                      onClick={doGetRet}>{langData.base.appframe.showCase.takeResult}</Button>
            </div>
            <Collapse defaultActiveKey={['innerCase']}>
              <Panel header={langData.base.appframe.showCase.directEmbedded} key="innerCase">
                <Detector code={'DemoCheck'} param={{objectType: 'customer', customerId: 'P001'}} detcReady={detcReady}
                          autoStart={false} callback={doCallback}/>
              </Panel>
            </Collapse>
          </Col>
        </Row>
      </div>

  )
}
</script>
<style lang="less">

</style>
