<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {useAppStore} from "@/stores/app";
import BrandEquipRatingList from './BrandEquipRatingList.vue'
import ModifyBrandInfoPicker from './ModifyBrandInfoPicker.vue'
import {DataTable, Fieldset} from "@amix/components";

const store = useAppStore();
const _this = getCurrentInstance().proxy;
const props = defineProps(['param','readOnly']);
const brandEquipListRef = ref();

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setValueReadonly('remarks', props.readOnly);
};

const brandRatingFormReady = (voList) => {
  _this.brandRatingVoList = voList;
  if (!props.readOnly){
    _this.brandRatingVoList.setColumnTemplate('brandCode', (text, record, i) => {
      return (<a onClick={() => modifyBrandInfo(text, record, i)}>{text}</a>)
    })
  }
};

const modifyBrandInfo =(text, record, i) =>{
  const param = {
    brandId : record.brandId,
    modifyFlag : '1',
    optionType : 'Rating'
  }
  _this.$openModal(<ModifyBrandInfoPicker {...param}/>, {
    defaultButton: true,
    title: '修改品牌',
    onOk: (modal, component, btn) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close();
          brandEquipListRef.value.tableRefresh();
          brandRatingTableRefresh();
        } else {
          btn.setLoading(false)
        }
      })
    }
  })
}

const submit = () => {
  return new Promise((resolve,reject)=>{
    saveInfo().then(async () => {
      _this.$Message.success('保存成功！');
      const isExist = await judgeIsAllRated();
      if (isExist.length > 0) {
        _this.$Modal.confirm({
          title: '确认操作',
          content: isExist,
          onOk: () => {
            resolve();
          }
        })
      } else {
        resolve();
      }
    }).catch(e=>{
      _this.$Message.error(e.message === '必输项未填写，请检查！' ? '评级说明未填写，请检查！' : e.message);
      reject(e);
    });
  });
}

// 判断是否存在共享额度
const judgeIsAllRated = () => {
  return _this.voInfo.invoke('judgeIsAllRated',{
    ratingRecordId:props.param.ratingRecordId
  })
}

const saveInfo = () => {
  return _this.voInfo.saveData();
}

const temporarilySave = () => {
  saveAllWithoutValidate();
}


const saveAllWithoutValidate = () => {
  return new Promise((resolve,reject)=>{
    _this.voInfo.saveWithoutValidate(null,{temporaryFlag:'1'}).then(res=>{
      _this.$Message.success('保存成功！');
      resolve(res)
    }).catch(e=>{
      reject(e)
    })
  })
}

const closeTab = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
}


const brandRatingTableRefresh = () => {
  _this.brandRatingVoList.refresh();
}

const render = () => {
  return (
    <div>
      <Fieldset legend={"基本信息"} toggle={false}  showArrow={false}>
        <DetailInfo
          dataFormId="brand-BrandRatingRecord"
          formReady={formReady}
          saveMessageEnable={false}
          params={{ratingRecordId : props.param.ratingRecordId}}
          contextPath={'Prod'}
        />
      </Fieldset>
      <BrandEquipRatingList ref = {brandEquipListRef} readOnly={props.readOnly} ratingRecordId = {props.param.ratingRecordId} ratingId = {props.param.ratingId} brandRatingTableRefresh = {brandRatingTableRefresh}/>
      <Fieldset legend="品牌评级" tips={"存在多个品牌设备评级时，品牌评级为该品牌最高的品牌设备评级"}>
        <DataTable
            dataFormId="brand-BrandRatingRecordList"
            formReady={brandRatingFormReady}
            params={{ratingRecordId: props.param.ratingRecordId}}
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
