<!--
 * @Author: xhan4
 * @Date: 2022-05-13 17:02:48
 * @LastEditTime: 2023-12-07 18:51:51
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: DetectorMain
-->
<template>
  <component :is="_renderDetectorMain"/>
</template>

<script lang="jsx" setup>
import DetectorList from './DetectorList'
import DetectorItemList from './DetectorItemList'

const state = reactive({
  code: null
})

const getSelected = (selectedRowKeys, selectedRows) => {
  state.code = (selectedRows[0] && selectedRows[0].code) || null
}

const _renderDetectorMain = () => {
  return (
      <div style={{marginLeft: '20px'}}>
        {langData.base.appframe.configuration.riskProbeConfiguration}
        <Row gutter={12}>
          <Col span={10}>
            <DetectorList
                getSelected={getSelected}
            />
          </Col>
          <Col span={14}>
            <DetectorItemList
                detectorCode={state.code}
            />
          </Col>
        </Row>
      </div>
  )
}

</script>
<style lang="less">

</style>
