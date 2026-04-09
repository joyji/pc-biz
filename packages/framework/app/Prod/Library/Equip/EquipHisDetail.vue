<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";
import {DataTable, Fieldset} from "@amix/components";
const _this = getCurrentInstance().proxy;
const props = defineProps(['equipId','operationType','modifyFlag','readOnly','preId','equipRecordId']);
const state = reactive({
  equipmentTypeItems:[],
  classifyLevelTwoItems:[],
  classifyLevelThreeItems:[],
  classifyLevelFourItems:[],
  params:{
    ...props
  }
});
const priceInfoRef=ref();

const formReady = (voInfo) => {
  _this.voInfoDetail = voInfo;
  initClassifyLevel();
};

const initClassifyLevel = () =>{
  const classifyLevelOne = _this.voInfoDetail.getValue('classifyLevelOne');
  const classifyLevelTwo = _this.voInfoDetail.getValue('classifyLevelTwo');
  const classifyLevelThree = _this.voInfoDetail.getValue('classifyLevelThree');
  _this.voInfoDetail.setItemDict('classifyLevelTwo',()=>{
    state.classifyLevelTwoItems = state.equipmentTypeItems.filter(item => item.code === classifyLevelOne)[0]?.children||[];
    return state.classifyLevelTwoItems;
  });

  _this.voInfoDetail.setItemDict('classifyLevelThree',()=>{
    state.classifyLevelThreeItems = state.classifyLevelTwoItems?.filter(item => item.code === classifyLevelTwo)[0]?.children||[];
    return state.classifyLevelThreeItems;
  })

  _this.voInfoDetail.setItemDict('classifyLevelFour',()=>{
    state.classifyLevelFourItems = state.classifyLevelThreeItems?.filter(item => item.code === classifyLevelThree)[0]?.children||[];
    return state.classifyLevelFourItems;
  })
}
onMounted(()=>{
  _this.$rest.get('/brand/equipmentType/tree').then(data=>{
    state.equipmentTypeItems = data;
  })
})


const render = () => {
  if(state.equipmentTypeItems.length===0){
    return null;
  }
  return (
    <div>
      <DetailInfo
          dataFormId="equip-EquipHisDetail"
          formReady={formReady}
          params={{equipRecordId:state.params.equipRecordId}}
          saveMessageEnable={false}
          reading={props.readOnly}
          contextPath={'Prod'}
      />
      <CommonDocListItemList
          objectId={state.params.equipId}
          objectType={"Equip"}
          hideHistory={true}
          readOnly={props.readOnly}
      />
      <Fieldset legend="未签约合同">
        <DataTable
            dataFormId="equip-SignContractList"
            contextPath={'Prod'}
            params={{equipId:state.params.equipId,listType:'unSigned'}}
        />
      </Fieldset>
      <Fieldset legend="已签约合同">
        <DataTable
            dataFormId="equip-SignContractList"
            contextPath={'Prod'}
            params={{equipId:state.params.equipId,listType:'signed'}}
        />
      </Fieldset>
    </div>
  );
};
</script>

<style lang="less"></style>
