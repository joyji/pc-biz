<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2023-12-07 18:52:50
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:多栏栅格
-->
<template>
  <component :is="_renderGridLayout"/>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const state = reactive({
  gutterKey: 1,
  colCountKey: 2
})

_this.gutters = {}
_this.colCounts = {};

[0, 10, 20, 30, 40, 50, 60].forEach((value, i) => {
  _this.gutters[i] = value
});
[2, 3, 4, 6, 8, 12].forEach((value, i) => {
  _this.colCounts[i] = value
})

const onGutterChange = (gutterKey) => {
  state.gutterKey = gutterKey
}
const onColCountChange = (colCountKey) => {
  state.colCountKey = colCountKey
}

const _renderGridLayout = () => {
  const cols = []
  const colCount = _this.colCounts[state.colCountKey]
  let colCode = ''
  for (let i = 0; i < colCount; i++) {
    (function (i) {
      cols.push(
          <Col key={i.toString} span={24 / colCount}>
            <div>{langData.base.appframe.showCase.theFirst.replace('{count}', i + 1)}</div>
          </Col>
      )
      colCode += `  <Col span={${24 / colCount}} />\n`
    })(i)
  }
  return (
      <div style={{paddingLeft: 10}}>
        <div style={{marginBottom: 16}}>
          <span style={{marginRight: 6}}>{langData.base.appframe.showCase.spacing}  </span>
          <div style={{width: '50%'}}>
            <Slider
                min={0}
                max={Object.keys(_this.gutters).length - 1}
                value={state.gutterKey}
                onChange={onGutterChange}
                marks={_this.gutters}
                step={null}
            />
          </div>
          <span style={{marginRight: 6}}>{langData.base.appframe.showCase.columnFigures}</span>
          <div style={{width: '50%'}}>
            <Slider
                min={0}
                max={Object.keys(_this.colCounts).length - 1}
                value={state.colCountKey}
                onChange={onColCountChange}
                marks={_this.colCounts}
                step={null}
            />
          </div>
        </div>
        <div id="components-grid-demo-playground">
          <Row gutter={_this.gutters[state.gutterKey]}>{cols}</Row>
          <pre>{`<Row gutter={${_this.gutters[state.gutterKey]}}>\n${colCode}</Row>`}</pre>
        </div>
      </div>
  )
}
</script>
<style lang="css">
@import url('./index.css');
</style>
