<!--
 * @Author: xhan4
 * @Date: 2022-03-22 14:58:19
 * @LastEditTime: 2023-12-08 10:21:34
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: 详情主要功能展示
-->
<template>
  <component :is="_renderMainFunction"/>
</template>
<script lang="jsx" setup>
import {Button, DetailInfo, Icon, Menu, ModalInput} from "@amix/components"
import BankCardList from './BankCardList'
import dayjs from 'dayjs'


let _this  = getCurrentInstance().proxy

const state = reactive({
  disabled: true,
  info: null
})

// Api接口展示
const _setValue = () => {
  _this.dataInfo.setValue("name", "test" + parseInt(Math.random() * 100)); // eslint-disable-line
}
const _getValue = () => {
  _this.$Notify.success({
    message: langData.base.appframe.showCase.getName,
    description: _this.dataInfo.getValue('name')
  })
}
const _getData = () => {
  _this.$Notify.success({
    message: langData.base.appframe.showCase.getFormData,
    description: JSON.stringify(_this.dataInfo.getData())
  })
}
const _setData = () => {
  _this.dataInfo.setData({engName: "test" + parseInt(Math.random() * 100)}); // eslint-disable-line
}
const _setItemVisible = (bool) => {
  _this.dataInfo.setItemVisible('gender', bool)
}
const _setItemRequired = (bool) => {
  _this.dataInfo.setItemRequired('birth', bool)
}
const _setValueReadonly = (bool) => {
  _this.$Notify.success({
    message: langData.base.appframe.showCase.selectedOperation,
    description:
    langData.base.appframe.showCase.tryToClickOnSelectBoxOfBirthday,
    duration: 6
  })
  _this.dataInfo.setValueReadonly('birth', bool)
}
const _setReadingMode = (bool) => {
  _this.dataInfo.setReadingMode('name', bool)
}
const _setGroupVisible = (bool) => {
  _this.dataInfo.setGroupVisible('20', bool)
}
const _setGroupReadonly = (bool) => {
  _this.dataInfo.setGroupReadonly('40', bool)
  _this.$Notify.success({
    message: langData.base.appframe.showCase.selectedOperation,
    description:
    langData.base.appframe.showCase
        .tryToClickOnTheEconomicSituationInTheGroupInputBox,
    duration: 6
  })
}
const _setGroupReadingMode = (bool) => {
  _this.dataInfo.setGroupReadingMode('30', bool)
}
const _setItemTemplate = (status) => {
  _this.dataInfo.setItemTemplate('name', <div>sdssss</div>, status)
}
const _getDictItems = (codeid) => {
  const dicts = _this.dataInfo.getDictItems(codeid)
  _this.$Notify.info({
    message: '',
    description: JSON.stringify(dicts)
  })
  console.log(dicts)
}
const _getDictItem = (codeid, value) => {
  const dicts = _this.dataInfo.getDictItem(codeid, value)
  _this.$Notify.info({
    message: '',
    description: JSON.stringify(dicts)
  })
  console.log(dicts)
}
const _getDictItemName = (codeid, value) => {
  const name = _this.dataInfo.getDictItemName(codeid, value)
  _this.$Notify.info({
    message: '',
    description: JSON.stringify(name)
  })
  console.log(name)
}
const _setItemPrefix = () => {
  _this.dataInfo.setItemPrefix(
      'name',
      'Prefix' + parseInt(Math.random() * 100)
  ); // eslint-disable-line
}
const _setItemSuffix = () => {
  _this.dataInfo.setItemSuffix(
      'name',
      'Suffix' + parseInt(Math.random() * 100)
  ); // eslint-disable-line
}
const _setLabelWidth = () => {
  _this.dataInfo.setLabelWidth('150px')
}
const _setItemLabelWidth = () => {
  _this.dataInfo.setItemLabelItemWidth('name', '250px')
}
const _setItemTips = () => {
  _this.$Notify.success({
    message: langData.base.appframe.showCase.mouseOperation,
    description: langData.base.appframe.showCase.moveMouseToNameInputBox,
    duration: 6
  })
  _this.dataInfo.setItemTips(
      'name',
      langData.base.appframe.showCase.floatingPrompt +
      parseInt(Math.random() * 100)
  ); // eslint-disable-line
}
const _setItemNotes = () => {
  _this.dataInfo.setItemNotes(
      'name',
      langData.base.appframe.showCase.desc + parseInt(Math.random() * 100)
  ); // eslint-disable-line
}
const _validate = () => {
  _this.dataInfo.validate((err, value) => {
    if (err) {
      _this.$Notify.error({
        message: langData.base.appframe.showCase.checkFailed,
        description: JSON.stringify(value)
      })
    } else {
      _this.$Notify.success(langData.base.appframe.showCase.pass)
    }
  })
}
const _saveData = () => {
  _this.$openLoading()
  _this.dataInfo.saveData((hasError) => {
    if (hasError) {
      _this.$Notify.error(langData.base.appframe.showCase.saveFailed + hasError)
    } else {
      _this.$Notify.success(langData.base.appframe.showCase.saveSuccess)
    }
    _this.$closeLoading()
  })
}
const _saveDataWithoutValidate = () => {
  _this.dataInfo.saveWithoutValidate((hasError) => {
    if (hasError) {
      _this.$Notify.error(langData.base.appframe.showCase.saveFailed)
    } else {
      _this.$Notify.success(langData.base.appframe.showCase.saveSuccess)
    }
  })
}

const formReady = (formInfo) => {
  formInfo.addButton([
    {
      name: langData.base.appframe.showCase.button1,
      type: 'primary',
      icon: 'Icon-Btn-Download-4',
      onClick: () => {
      }
    },
    {
      name: langData.base.appframe.showCase.button2,
      type: 'primary',
      icon: 'fa-file',
      onClick: () => {
      }
    }
  ])
}
// 界面渲染
const dataReady = (dataInfo) => {
  _this.dataInfo = dataInfo
  state.disabled = false
  _this.dataInfo.setReadingMode('createdBy', true)
  _this.dataInfo.setReadingMode('updatedBy', true)
  _this.dataInfo.setItemTemplate(
      'bankCard1',
      <BankCardList personId={'18'} langData={langData}/>,
      true
  )
  _this.dataInfo.setGroupTemplate(
      '55',
      <BankCardList personId={'18'} langData={langData}/>
  )
  _this.dataInfo.setValue('birth', dayjs(new Date()).format('YYYY-MM-DD'))

  // 校验规则
  _this.dataInfo.addValidate('checkWeight1', (value, object) => {
    // console.log(object);
    return new Promise((resolve, reject) => {
      if (parseInt(value) > 250) {
        resolve({
          passed: false,
          message: `${langData.base.appframe.showCase.weightNoMoreThan}280`
        })
      }else{
        resolve({passed:true})
      }
    })
  })
  _this.dataInfo.addValidate('checkWeight2', (value, object) => {
    return new Promise((resolve, reject) => {
      if (parseInt(value) > 280) {
        resolve({
          passed: false,
          message: `${langData.base.appframe.showCase.weightNoMoreThan}280`
        })
      }else{
        resolve({passed:true})
      }
    })
  })

  _this.dataInfo.setItemOnChange('monthIncome', monthIncomeOnChange)
}

const monthIncomeOnChange = (value) => {
  if (value) {
    _this.dataInfo.setItemValueToMoney('monthIncomeUpperCase', value)
  }
}

const _useModalInput = () => {
  _this.dataInfo.setItemTemplate('name', () => {
    const data = _this.dataInfo.getData()
    return (
        <ModalInput
            dataTable={{
              dataFormId: 'demo-BeanPersonList',
              dataReady: (voModalTable) => {
                voModalTable.setSelectedRows([{id: data.id}])
              },
              majorKey: 'id'
            }}
            // blockEdit={true}
            // doubleClick
            modal={{
              title: langData.base.appframe.showCase.selectData,
              onOk: (e, row) => {
                row &&
                row.length &&
                _this.dataInfo.setData({
                  ...row[0]
                })
              }
            }}
        />
    )
  })
}

const _renderMainFunction = () => {
  const menuItem = (text, onChange) => (
      <Menu.Item>
        <a onClick={onChange}>{text}</a>
      </Menu.Item>
  )
  return (
      <Row gutter={10}>
        <Col span={6}>
          <RadioGroup value="small">
            <Button onClick={() => _getValue()}>getValue</Button>
            <Button onClick={() => _setValue()}>setValue</Button>(
            {langData.base.appframe.showCase.name})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _getData()}>getData</Button>
            <Button onClick={() => _setData()}>setData</Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setItemVisible(true)}>
              {langData.base.appframe.showCase.visible}
            </Button>
            <Button onClick={() => _setItemVisible(false)}>
              {langData.base.appframe.showCase.invisible}
            </Button>
            ({langData.base.appframe.showCase.gender})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setItemRequired(true)}>
              {langData.base.appframe.showCase.necessary}
            </Button>
            <Button onClick={() => _setItemRequired(false)}>
              {langData.base.appframe.showCase.notNecessary}
            </Button>
            ({langData.base.appframe.showCase.birthday})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setValueReadonly(true)}>
              {langData.base.appframe.showCase.readOnly}
            </Button>
            <Button onClick={() => _setValueReadonly(false)}>
              {langData.base.appframe.showCase.notReadOnly}
            </Button>
            ({langData.base.appframe.showCase.birthday})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setReadingMode(true)}>
              {langData.base.appframe.showCase.textMode}
            </Button>
            <Button onClick={() => _setReadingMode(false)}>
              {langData.base.appframe.showCase.noTextMode}
            </Button>
            ({langData.base.appframe.showCase.name})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setGroupVisible(true)}>
              {langData.base.appframe.showCase.groupingVisible}
            </Button>
            <Button onClick={() => _setGroupVisible(false)}>
              {langData.base.appframe.showCase.groupingNotVisible}
            </Button>
            ({langData.base.appframe.showCase.contactBlock})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setGroupReadonly(true)}>
              {langData.base.appframe.showCase.groupingReadOnly}
            </Button>
            <Button onClick={() => _setGroupReadonly(false)}>
              {langData.base.appframe.showCase.groupingIsNotReadOnly}
            </Button>
            ({langData.base.appframe.showCase.economicConditionsSet})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setGroupReadingMode(true)}>
              {langData.base.appframe.showCase.groupText}
            </Button>
            <Button onClick={() => _setGroupReadingMode(false)}>
              {langData.base.appframe.showCase.groupNonText}
            </Button>
            ({langData.base.appframe.showCase.professionalBlock})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setItemTips()}>
              {langData.base.appframe.showCase.floatingPrompt}
            </Button>
            <Button onClick={() => _setItemNotes()}>
              {langData.base.appframe.showCase.desc}
            </Button>
            ({langData.base.appframe.showCase.name})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setItemPrefix()}>
              {langData.base.appframe.showCase.fieldPrefix}
            </Button>
            <Button onClick={() => _setItemSuffix()}>
              {langData.base.appframe.showCase.fieldSuffix}
            </Button>
            ({langData.base.appframe.showCase.name})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setLabelWidth()}>
              {langData.base.appframe.showCase.formLabelWidth}
            </Button>
            <Button onClick={() => _setItemLabelWidth()}>
              {langData.base.appframe.showCase.singleLabelWidth}
            </Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _validate()}>
              <Icon type="fa-medkit"/>
              {langData.base.appframe.showCase.check}
            </Button>
            <Button onClick={() => _saveData()}>
              <Icon type="Icon-Btn-Save-3"/>
              {langData.base.appframe.showCase.save}
            </Button>
            <Button onClick={() => _saveDataWithoutValidate()}>
              {langData.base.appframe.showCase.noCheckSave}
            </Button>
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _setItemTemplate(true)}>
              {langData.base.appframe.showCase.fieldTemplate + '(true)'}
            </Button>
            <Button onClick={() => _setItemTemplate(false)}>
              {langData.base.appframe.showCase.fieldTemplate + '(false)'}
            </Button>
            ({langData.base.appframe.showCase.name})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _getDictItems('gender')}>
              {langData.base.appframe.showCase.dataDictionary}
            </Button>
            <Button onClick={() => _getDictItem('gender', '2')}>
              {langData.base.appframe.showCase.dataDictionaryValue}
            </Button>
            <Button onClick={() => _getDictItemName('gender', '2')}>
              {langData.base.appframe.showCase.dictionaryEntryName}
            </Button>
            ({langData.base.appframe.showCase.gender})
          </RadioGroup>
          <RadioGroup value="small">
            <Button onClick={() => _useModalInput()}>
              {langData.base.appframe.showCase.builtInButtonDialog}
            </Button>
            ({langData.base.appframe.showCase.name})
          </RadioGroup>
        </Col>
        <Col span={18}>
          <DetailInfo
              dataFormId="demo-PersonGroupInfo"
              buttonOffsetLeft={500}
              // buttonOffsetTop={300}
              buttonFixed={true}
              params={{id: 18}}
              formReady={formReady}
              dataReady={dataReady}
              name={langData.base.appframe.showCase.test}
              // defaultButton
              onValuesChange={(props, values, allValues) => {
                console.log(props, values, allValues)
              }}
              valueNullHolder={'-'}
              labelAlign={'right'}
              // navigationRight
              // navigationLeft
              // offsetTop={'100px'}
              // offsetLeft={800}
              nodeColor={'#eee'}
          />
        </Col>
      </Row>
  )
}
</script>
<style lang="less">
</style>
