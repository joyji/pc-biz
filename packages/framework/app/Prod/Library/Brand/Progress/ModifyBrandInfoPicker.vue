<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {useAppStore} from "@/stores/app";
import {TreeSelect} from "@amix/components";
const store = useAppStore();
const _this = getCurrentInstance().proxy;
const props = defineProps(['brandId','modifyFlag','optionType']);
const state = reactive({
  equipmentTypeItems:[],
  treeSelectValue:[],
  loading:true,
  ...props
})

onMounted(()=>{
  const level = '3';
  _this.$rest.get(`/brand/equipmentType/tree/level`).then(data=>{
    state.equipmentTypeItems = data;
    state.loading =false;
  })
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  const equipmentType = _this.voInfo.getValue("equipmentType")
  state.treeSelectValue = equipmentType?.split(',');
    _this.voInfo.setItemTemplate('equipmentType', () => {
      return <div style={{width:'100%'}}><TreeSelect
          options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
          nodeTitle={"name"}
          nodeKey={"code"}
          onChange={(value) => treeChange(value)}
          value={state.treeSelectValue || []}
          dictCodeTreeLeafOnly
          multiple={true}
          treeCheckable={true}
          treeDefaultExpandAll={true}
          // showCheckedStrategy={'SHOW_PARENT'}
          maxTagCount={1}
          showSearch={false}
          placeholder={'请选择设备'}
      ></TreeSelect></div>
    });
};


const treeChange = (value) => {
  state.treeSelectValue = value || [];
  _this.voInfo.setValue("equipmentType",value.length>0? value.join(','):null);
}

const saveAllData = () => {
  Promise.all([
    saveInfo(),
  ]).then(()=>{
    const brandId = _this.voInfo.getValue("brandId");
    _this.$Modal.confirm({
      title: '确认操作',
      content: '本次是否发起评级流程？',
      onOk: () => {
        _this.voInfo.invoke('submitBrandRating',{
          brandId
        }).then(value => {
          closeTab();
          _this.$flexTabs.open('品牌评级审批', 'Prod/Library/Brand/Progress/BrandRatingProcessor', {
            ...value,
            preId: props.param.__id
          });
        });
      }
    })
  });
};

const saveInfo = (cb) => {
  return _this.voInfo.saveData(null,{modifyFlag : state.modifyFlag,optionType:props.optionType}).then(()=>{
    state.modifyFlag = '0';
    cb && cb(null);
  });
}

const saveDataWithoutValidate = () => {
  return _this.voInfo.saveWithoutValidate(null,{temporaryFlag:'1',modifyFlag : state.modifyFlag,optionType:props.optionType}).then(()=>{
    state.modifyFlag = '0';
  });
};

const closeTab = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
}

const render = () => {
  if(state.loading){
    return null;
  }
  return (
      <div>
        <DetailInfo
            dataFormId="brand-BrandInfo"
            formReady={formReady}
            params={{brandId: props.brandId}}
            contextPath={'Prod'}
        />
      </div>
  )
};

defineExpose({
  saveInfo
})
</script>

<style lang="less"></style>
