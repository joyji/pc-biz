<!--
 * @Author: rhuang
 * @Date: 2022-03-21 10:19:28
 * @LastEditTime: 2023-12-08 10:24:15
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: CustomizeSearchFilter
-->
<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Slider, TabPane, Tabs} from "@amix/components"


let _this  = getCurrentInstance().proxy
const formReady1 = (formList1) => {
  _this.formList1 = formList1
  formList1.setFilterExpanded(true)
  formList1.setFilterValue({code: 'P1'})
  // formList1.setFilterValue("code",function(){return "P1"});

  // 使用自定义组件设置生日搜索器
  formList1.setFilterItemTemplate('age', (filter) => {
    const marks = {
      10: '10',
      20: '20',
      30: {
        style: {
          color: '#f50'
        },
        label: <strong>30</strong>
      },
      40: {
        style: {
          color: '#f50'
        },
        label: <strong>40</strong>
      },
      50: '50',
      60: '60'
    }
    return (
        <div>
          <h4>{filter.name}:</h4>
          <Slider range marks={marks} defaultValue={[18, 36]} min={8} max={68}
                  onAfterChange={ageOnChange}/>
        </div>
    )
  })
  // 使用自定义组件设置性别搜索
  formList1.setFilterItemTemplate('gender', (filter, dict) => {
    // console.log(filter,dict);
    return (
        <div>
          <span style={{display: 'inline-block', width: '84px'}}>{filter.name}:</span>
          <RadioGroup defaultValue="horizontal" onChange={genderOnChange}>
            <RadioButton value="1">{langData.base.appframe.showCase.male}</RadioButton>
            <RadioButton value="2">{langData.base.appframe.showCase.female}</RadioButton>
            <RadioButton value="0">{langData.base.appframe.showCase.unknownGender}</RadioButton>
          </RadioGroup>
        </div>
    )
  })
}

const genderOnChange = (e) => {
  const genderValue = e.target.value
  _this.formList1.setFilterValue({gender: genderValue}, () => {
    _this.formList1.doSearch()
  })
}

const ageOnChange = (value) => {
  console.log('age', value)
  _this.formList1.setFilterValue({age: value}, () => {
    _this.formList1.doSearch()
  })
}

const formReady2 = (formList2) => {
  _this.formList2 = formList2
  formList2.setFilterExpanded(true)
  formList2.setFilterFooterVisible(false)
  formList2.setFilterTemplate(() => {
    const marks = {
      10: '10',
      20: '20',
      30: {
        style: {
          color: '#f50'
        },
        label: <strong>{langData.base.appframe.showCase.andStand}</strong>
      },
      40: {
        style: {
          color: '#f50'
        },
        label: <strong>{langData.base.appframe.showCase.noProblem}</strong>
      },
      50: '50',
      60: '60'
    }

    return (
        <div style={{width: '100%'}}>
          <h4>{langData.base.appframe.showCase.age}</h4>
          <Slider range marks={marks} defaultValue={[18, 36]} min={8} max={68}
                  onAfterChange={ageOnChange2}/>
          <h4>{langData.base.appframe.showCase.gender}</h4>
          <RadioGroup defaultValue="horizontal" onChange={genderOnChange2}>
            <RadioButton value="1">{langData.base.appframe.showCase.male}</RadioButton>
            <RadioButton value="2">{langData.base.appframe.showCase.female}</RadioButton>
            <RadioButton value="0">{langData.base.appframe.showCase.unknownGender}</RadioButton>
          </RadioGroup>
        </div>
    )
  })
}

const ageOnChange2 = (value) => {
  _this.formList2.setFilterValue({age: value}, () => {
    _this.formList2.doSearch()
  })
}

const genderOnChange2 = (e) => {
  const genderValue = e.target.value
  _this.formList2.setFilterValue({gender: genderValue}, () => {
    _this.formList2.doSearch()
  })
}

const render = () => {
  return (
      <Tabs defaultActiveKey="A" tabPosition={'left'}>
        <TabPane tab={langData.base.appframe.showCase.modifyASingleFilter} key="A">
          <DataTable
              dataFormId="demo-CustomizeFilterBeanPersonList"
              formReady={formReady1}
              requestData={false}
          >
            {{
              buttons: () => (
                  <>
                    <RoButton>Button 1</RoButton>
                    <RoButton>Button 2</RoButton>
                    <RoButton>Button 3</RoButton>
                  </>
              )
            }}
          </DataTable>
        </TabPane>
        <TabPane tab={langData.base.appframe.showCase.wholeFilterRedefined} key="B">
          <DataTable
              dataFormId="demo-CustomizeFilterBeanPersonList"
              formReady={formReady2}
              requestData={false}
          />
        </TabPane>
      </Tabs>
  )
}

</script>
<style lang="">

</style>
