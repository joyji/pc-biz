<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DetailInfo} from "@amix/components";
import CommonDocListItemList from "../../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";

let _this  = getCurrentInstance().proxy;
const props = defineProps(["params","readOnly","formReady"]);
const state = reactive({
  status:false,
  equipmentTypeItems:[],
})



onMounted(()=>{
  _this.$rest.get('/brand/equipmentType/tree').then(data=>{
    state.equipmentTypeItems = data;
  })
})

const onBlur = (e)=>{
  const brandName = e.target.value
  _this.$rest.get(`/brand/getBrandByName/${brandName}`, {}, {}, 'prod').then(res => {
    if (res && res.code === '00000000') {
      if(res.data){
        _this.voInfo.setValue('brandId', res?.data?.brandId);
        _this.voInfo.setValue('brandCode', res?.data?.brandCode);
      }else{
        _this.voInfo.setValue('brandId', '');
        _this.voInfo.setValue('brandCode', '');
      }
      let info = _this.voInfo.getData();
    }
  });
}

const dataReady = async () => {
  classifyLevelOneOnChange(_this.voInfo.getValue('classifyLevelOne'));
}
const saveInfoData=()=>{
  _this.voInfo.save();
}

const getData = () => {
   return _this.voInfo.getData()
}
const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  props.formReady&&props.formReady(voInfo)
  _this.voInfo.setValueReadonly('equipName', false);
  _this.voInfo.setValueReadonly('shortName', false);
  _this.voInfo.setValueReadonly('equipCode', true);

  initClassifyLevel();
  // _this.voInfo.setItemOnChange('classifyLevelOne', value => classifyLevelOneChangeEvent(value));
  _this.voInfo.setItemOnChange('classifyLevelTwo', value => classifyLevelTwoChangeEvent(value));
  _this.voInfo.setItemOnChange('classifyLevelThree', value => classifyLevelThreeChangeEvent(value));

  _this.voInfo.setItemTemplate('brandName',(text,record)=>{return <Input value={text} onChange={(e)=>{_this.voInfo.setValue('brandName',e.target.value)}} onBlur={onBlur}/>})

  medEquipTypeChangeEvent(_this.voInfo.getValue('medEquipType'))
  _this.voInfo.setItemOnChange('medEquipType', value => medEquipTypeChangeEvent(value));
    _this.voInfo.setItemSuffix("manufacturerCode", () => {
      if (!props.readOnly){
        return (
            <DataTablePicker
                dataFormId="cust-ManufacturerSelector"
                pageSize={5}
                hideAdBtn={true}
                contextPath={'cust'}
                title="请选择生产商"
                onOk={(e, row) => {
                  row && _this.voInfo.setData({
                    manufacturerId: row.id,
                    manufacturerCode: row.custCode,
                    manufacturerName: row.custName
                  });
                }}
            />
        );
      }
    });

  _this.voInfo.setItemSuffix("brandName", () => {
    if (!props.readOnly){
      return (
          <DataTablePicker
              dataFormId="equip-BrandSelector"
              //dataReady={dataReadyBrandList}
              pageSize={5}
              hideAdBtn={true}
              title="请选择品牌"
              onOk={(e, row) => {
                _this.voInfo.setItemOnChange('brandName', value => brandNameChangeEvent(false));
                row && _this.voInfo.setData({
                  brandId: row.brandId,
                  brandCode: row.brandCode,
                  brandName: row.brandName
                });
                _this.voInfo.setItemOnChange('brandName', value => brandNameChangeEvent(true));
              }}
          />
      );
    }
  });

  _this.voInfo.setItemOnChange('classifyLevelOne',(value) =>{
    classifyLevelOneOnChange(value, true);
  })


}


const initClassifyLevel = () =>{
  const classifyLevelOne = _this.voInfo.getValue('classifyLevelOne');
  const classifyLevelTwo = _this.voInfo.getValue('classifyLevelTwo');
  const classifyLevelThree = _this.voInfo.getValue('classifyLevelThree');
  if (classifyLevelOne === '100000'){
    _this.voInfo.setItemRequired('medEquipType', true);
  }
  _this.voInfo.setItemDict('classifyLevelTwo',()=>{
    state.classifyLevelTwoItems = state.equipmentTypeItems.filter(item => item.code === classifyLevelOne)[0]?.children||[];
    return state.classifyLevelTwoItems;
  });

  _this.voInfo.setItemDict('classifyLevelThree',()=>{
    state.classifyLevelThreeItems = state.classifyLevelTwoItems?.filter(item => item.code === classifyLevelTwo)[0]?.children||[];
    return state.classifyLevelThreeItems;
  })

  _this.voInfo.setItemDict('classifyLevelFour',()=>{
    state.classifyLevelFourItems = state.classifyLevelThreeItems?.filter(item => item.code === classifyLevelThree)[0]?.children||[];
    return state.classifyLevelFourItems;
  })
}

const brandNameChangeEvent = (flag) =>{
  if(flag){
    _this.voInfo.setValue('brandId', '');
  }
}
// // 一级分类监听事件
// const classifyLevelOneChangeEvent = (value) =>{
//   _this.voInfo.setItemDict('classifyLevelTwo',()=>{
//     state.classifyLevelTwoItems = state.equipmentTypeItems.filter(item => item.code === value)[0]?.children||[];
//     return state.classifyLevelTwoItems;
//   });
// }

// 二级分类监听事件
const classifyLevelTwoChangeEvent = (value) =>{
  _this.voInfo.setItemDict('classifyLevelThree',()=>{
    state.classifyLevelThreeItems = state.classifyLevelTwoItems?.filter(item => item.code === value)[0]?.children||[];
    return state.classifyLevelThreeItems;
  })
  _this.voInfo.setValue('classifyLevelThree', '');
  _this.voInfo.setValue('classifyLevelFour', '');
}

// 三级分类监听事件
const classifyLevelThreeChangeEvent = (value) =>{
  _this.voInfo.setItemDict('classifyLevelFour',()=>{
    state.classifyLevelFourItems = state.classifyLevelThreeItems?.filter(item => item.code === value)[0]?.children||[];
    return state.classifyLevelFourItems;
  })
  _this.voInfo.setValue('classifyLevelFour', '');
}

const dataReadyBrandList = (voList) => {
  _this.brandVoList = voList;
  _this.brandVoList.setColumnTemplate('equipmentType', (text, record) => {
    return  <TreeSelect
        options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        reading={true}
        disabled={true}
        nodeKey={"code"}
        value={record.equipmentType?.split(',') || []}
        item={{
          elementUIHint: {
            htmlStyle: JSON.stringify({width: '400px'}),
          },
        }}
        multiple={true}
        treeCheckable={false}
        treeDefaultExpandAll={true}
        // showCheckedStrategy={'SHOW_PARENT'}
        maxTagCount={3}
    ></TreeSelect>
  });
}
const medEquipTypeChangeEvent = (value) =>{
  if (['TwoCategory','ThreeCategory'].includes(value)){
    _this.voInfo.setItemRequired('medDeviceRegCode', true);
    _this.voInfo.setItemRequired('medDeviceRegStartDate', true);
    _this.voInfo.setItemRequired('medDeviceRegEndDate', true);
  }else {
    _this.voInfo.setItemRequired('medDeviceRegCode', false);
    _this.voInfo.setItemRequired('medDeviceRegStartDate', false);
    _this.voInfo.setItemRequired('medDeviceRegEndDate', false);
  }
}

const classifyLevelOneOnChange = (value, flag) => {
  _this.voInfo.setItemDict('classifyLevelTwo',()=>{
    state.classifyLevelTwoItems = state.equipmentTypeItems.filter(item => item.code === value)[0]?.children||[];
    return state.classifyLevelTwoItems;
  });

  if(flag){
    _this.voInfo.setValue('classifyLevelTwo', '');
    _this.voInfo.setValue('classifyLevelThree', '');
    _this.voInfo.setValue('classifyLevelFour', '');
  }

  if (value === '100000') {
    //医疗普惠
    _this.voInfo.setValueReadonly('medEquipType',false);
    _this.voInfo.setValueReadonly('medDeviceRegCode',false);
    _this.voInfo.setValueReadonly('medDeviceRegStartDate',false);
    _this.voInfo.setValueReadonly('medDeviceRegEndDate',false);
    _this.voInfo.setItemRequired('medEquipType', true);
  }else{
    //创新普惠
    _this.voInfo.setItemRequired('medEquipType', false);
    _this.voInfo.setItemRequired('medDeviceRegCode', false);
    _this.voInfo.setItemRequired('medDeviceRegStartDate', false);
    _this.voInfo.setItemRequired('medDeviceRegEndDate', false);

    nextTick(() => {
      _this.voInfo.setValueReadonly('medEquipType', true);
      _this.voInfo.setValueReadonly('medDeviceRegCode', true);
      _this.voInfo.setValueReadonly('medDeviceRegStartDate', true);
      _this.voInfo.setValueReadonly('medDeviceRegEndDate', true);

      _this.voInfo.setValue('medEquipType','');
      _this.voInfo.setValue('medDeviceRegCode','');
      _this.voInfo.setValue('medDeviceRegStartDate','');
      _this.voInfo.setValue('medDeviceRegEndDate','');
    })
  }
}
const render = () => {
  return (
      <DetailInfo
          dataFormId="equip-Detail_ChangeAfter"
          formReady={formReady}
          reading={props.readOnly}
          dataReady={dataReady}
          params={{recordId: props.params.recordId}}
          contextPath={'Prod'}
      />
  )
}

defineExpose({
  getData,
  saveInfoData
})


</script>