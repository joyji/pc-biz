<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {useAppStore} from "@/stores/app";
import BrandEquipRatingList from './BrandEquipRatingList.vue'
import {DataTable, Fieldset} from "@amix/components";

const store = useAppStore();
const _this = getCurrentInstance().proxy;
const props = defineProps(['param','readOnly']);


const formReady = (voInfo) => {
  _this.voInfo = voInfo;
};

const brandRatingFormReady = (voList) => {
  _this.brandRatingVoList = voList;
};


const submit = () => {
  return saveInfo();
}

const saveInfo = () => {
  return _this.voInfo.saveData();
}

const temporarilySave = () => {
  saveAllWithoutValidate();
}


const saveAllWithoutValidate = () => {
  return _this.voInfo.saveWithoutValidate();
}

const closeTab = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
}


const brandRatingTableRefresh = () => {
  _this.brandRatingVoList.refresh();
}
const formReady3=(voList3)=>{

}

const addBrandRow = (record) => {
  _this.list3.invoke('addBrandEquipRating',record).then(data => {
    tableRefresh();
    props.brandRatingTableRefresh();
  })
}

const render = () => {
  return (
    <div>
      <BrandEquipRatingList ratingRecordId = {props.param.ratingRecordId} ratingId = {props.param.ratingId} brandRatingTableRefresh/>
      <Fieldset legend={"变更说明"} toggle={false}  showArrow={false}>
        <DetailInfo
            dataFormId="brand-ChangeDescription"
            formReady={formReady2}
            params={{brandId: props.param.brandId}}
            contextPath={'Prod'}
        />
      </Fieldset>
      <Fieldset legend={"品牌基本信息"} toggle={false}  showArrow={false}>
        <DetailInfo
            dataFormId="brand-BrandInfo_Change"
            formReady={formReady}
            params={{brandId: props.param.brandId}}
            contextPath={'Prod'}
        />
      </Fieldset>
      <Fieldset legend={"评级列表"} toggle={false}  showArrow={false}>
        <DataTable
            dataFormId="brand-brandList_change"
            formReady={formReady3}
            dataReady={dataReady3}
            params={{brandId: props.param.brandId}}
            selectionType="multiple"
            contextPath={'Prod'}
        />
      </Fieldset>
      <Fieldset legend={"附件信息"} toggle={false}  showArrow={false}>
        <DataTable
            dataFormId="brand-AttachmentList_change"
            formReady={formReady4}
            dataReady={dataReady4}
            params={{brandCode: props.param.brandCode}}
            contextPath={'Prod'}
        />
      </Fieldset>
    </div>
  );
};

defineExpose({
  submit,
  temporarilySave,
  brandRatingTableRefresh
})
</script>

<style lang="less"></style>
