<template>
  <component :is='_renderIndustryConst'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import {nextTick, readonly} from 'vue'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  id: String,
  refresh: Function,
  readOnly:Boolean
})

const state = reactive({
    businessCategory: [],
    businessSubcategory: {},
    businessDetail: {}
})

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  // _this.voInfo.setValue('id', _this.roId)
  // _this.businessCategory = _this.voInfo.getDictItems('bizTypeMajor');
  // _this.voInfo.setItemDict('bizTypeMajor', () => {
  //   return _this.businessCategory.filter(item => ['01', '02'].contains(item.code))
  // });
  // _this.businessSubcategory = _this.voInfo.getDictItems('bizTypeMinor');
  // //_this.voInfo.setItemDict('bizTypeMinor', null);
  // _this.businessDetail = _this.voInfo.getDictItems('bizTypeSubclass');
  // //_this.voInfo.setItemDict('bizTypeSubclass', null);
  // _this.voInfo.setItemOnChange('bizTypeMajor', (val) => businessCategoryOnChange(val));
  // _this.voInfo.setItemOnChange('bizTypeMinor', (val) => businessSubcategoryOnChange(val));

  // if (!_this.voInfo.getValue('bizTypeMinor')) {
  //   _this.voInfo.setValueReadonly('bizTypeMinor', true);
  // }
  // if (!_this.voInfo.getValue('bizTypeSubclass')) {
  //   _this.voInfo.setValueReadonly('bizTypeSubclass', true);
  // }
  _this.voInfo.setItemTemplate('bizTypeSubclass',(text)=>{
     return  <div style={{width:'100%'}}><TreeSelect
        options={ _this.voInfo.getDictItems('bizTypeSubclass')} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        nodeKey={"code"}
        value={text&&text.split(',') || []}
        multiple={true}
        treeCheckable={!props.readOnly}
          treeDefaultExpandAll={true}
          // showCheckedStrategy={'SHOW_ALL'}
        onChange={(value)=>{!props.readOnly&&changeBizTypeSubclass(value)}}
        // showCheckedStrategy={'SHOW_PARENT'}
    ></TreeSelect>
  </div>
  })
}
const changeBizTypeSubclass=(value)=>{
  _this.voInfo.setValue('bizTypeSubclass',value.join(','))
}
const businessCategoryOnChange = (value) => {
    // const dictItem = _this.voInfo.getDictItem('bizTypeMajor', value);
    if (!value) {
      _this.voInfo.setItemDict('bizTypeMinor',[])
      _this.voInfo.setValue('bizTypeMinor', undefined);
      _this.voInfo.setValueReadonly('bizTypeMinor', true);
      return ;
    }
    _this.voInfo.setValueReadonly('bizTypeMinor', false);
    const dataArr = value.split(",");
    const dictItems = _this.businessCategory.filter(item => dataArr.contains(item['code']));
    if(dataArr.length!==2){
      if (_this.voInfo.getValue('bizTypeMinor')) {
        _this.voInfo.setValue('bizTypeMinor', undefined);
      }
    }
    _this.voInfo.setItemDict('bizTypeMinor', _this.businessSubcategory.filter(item => {
      for(let i = 0; i < dictItems.length;i++) {
        let dictItem = dictItems[i];
        if (item['sortCode'].startsWith(dictItem['sortCode'])) {
          // 消费医疗0110、严肃医疗0111、科医融0112、医疗器械批发零售业0107、科学仪器批发零售业0108
          if (!['0110', '0111', '0112', '0107', '0108'].contains(item.code)) {
            return true;
          }
        }
      }
      return false;
    }))
}

const businessSubcategoryOnChange = (value) => {
  if (!value) {
      _this.voInfo.setItemDict('bizTypeSubclass',[]);
      _this.voInfo.setValue('bizTypeSubclass', undefined);
      _this.voInfo.setValueReadonly('bizTypeSubclass', true);
      return;
    }

    _this.voInfo.setValueReadonly('bizTypeSubclass', false);
    const dataArr = value.split(",");
    const dictItems = _this.businessSubcategory.filter(item => dataArr.contains(item['code']));
    if(dataArr.length!==2){
      if (_this.voInfo.getValue('bizTypeSubclass')) {
      _this.voInfo.setValue('bizTypeSubclass', undefined);
    }
    }

    _this.voInfo.setItemDict('bizTypeSubclass', _this.businessDetail.filter(item => {

      for(let i = 0; i < dictItems.length;i++) {
        let dictItem = dictItems[i];
        if (item['sortCode'].startsWith(dictItem['sortCode'])) {
          return true;
        }
      }
      return false;
    }))
}

// 保存
const saveIndustryConst = async(cb) => {
  await _this.voInfo.setValue('productId',cb.productId);
    return _this.voInfo.saveData()
  
}
// 暂存
const tempSaveIndustryConst = (cb) => {
  _this.voInfo.setValue('productId',cb.productId);
  nextTick(()=>{
    return _this.voInfo.saveWithoutValidate()
  })
}

const _renderIndustryConst = () => {
  return (
      <DetailInfo
          dataFormId="product-IndustryConstInfo"
          saveMessageEnable={false}
          dataReady={dataReady}
          params={{productId: _this.roId}}
          reading={props.readOnly}
          contextPath={'Prod'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveIndustryConst,
  tempSaveIndustryConst
})
</script>
<style lang='less'>

</style>
