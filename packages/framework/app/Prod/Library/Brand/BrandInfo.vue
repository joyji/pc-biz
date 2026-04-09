<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {useAppStore} from "@/stores/app";
import {TreeSelect} from "@amix/components";
import BrandDealerList from './BrandDealerList.vue'
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";
import {getPermissions} from "@/lib/permissions";
const store = useAppStore();
const _this = getCurrentInstance().proxy;
const props = defineProps(['param']);
const state = reactive({
  equipmentTypeItems:[],
  treeSelectValue:[],
  loading:true,
  brandRecordId:null,
  ...props
})

onMounted(()=>{
  const level = '3';
  _this.$rest.get(`/brand/getEquipmentTypeDictTree`).then(data=>{
    state.equipmentTypeItems = data.data;
    state.loading =false;
  })
})
// 设置不可选的日期
const disabledDate = (current) => {
 return current &&current>dayjs().endOf('year')
}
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
    _this.voInfo.setItemTemplate('establishedTime',(text)=>{
      return <YearPicker disabledDate={disabledDate}/>
    })
};


const treeChange = (value) => {
  state.treeSelectValue = value || [];
  _this.voInfo.setValue("equipmentType",value.length>0? value.join(','):null);
}

const saveAllData = () => {
  Promise.all([
    saveInfo(),
  ]).then(async ()=>{
    const brandId = _this.voInfo.getValue("brandId");
    // await startDealerProcess(brandId);
    _this.voInfo.invoke('startDealerProcess',{
      brandId
    }).then(data=>{
      // if (data.length > 0){
      //   _this.$Message.error(data);
      // }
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
          }).catch(err => {
            _this.$Message.error(err.message);
          });
        },
        onCancel:()=>{
          closeTab()
        }
      })
    })
  }).catch(e=>{
    _this.$Message.error(e.message);
  });
};

// 发起经销商授权流程
const startDealerProcess = (brandId) => {
  _this.voInfo.invoke('startDealerProcess',{
    brandId
  }).then(data=>{
    if (data.length > 0){
      _this.$Message.error(data);
    }
  })
}

const saveInfo = () => {
  return new Promise((resolve,reject)=>{
    _this.voInfo.saveData(null,{saveFlag:'Y',brandRecordId:state.brandRecordId,modifyFlag : state.param.modifyFlag,optionType:props.param.optionType}).then((value)=>{
    state.param.modifyFlag = '0';
    state.brandRecordId = value.brandRecordId;
  }).then(res=>{
    _this.$Message.success('保存成功！')
    resolve(res)
  }).catch(e=>{
    reject(e)
  })
  })
}

const saveDataWithoutValidate = () => {
  if (_this.voInfo.getValue('equipmentType')== null || _this.voInfo.getValue('equipmentType') === '') {
    _this.$Message.error('暂存失败，设备分类必填');
    return;
  }
  return new Promise((resolve,reject)=>{
    _this.voInfo.saveWithoutValidate(null,{saveFlag:'N',brandRecordId:state.brandRecordId,temporaryFlag:'1',modifyFlag : state.param.modifyFlag,optionType:props.param.optionType}).then((value)=>{
    state.param.modifyFlag = '0';
    state.brandRecordId = value.brandRecordId;
  }).then(res=>{
    _this.$Message.success('暂存成功！')
    resolve(res)
  }).catch(e=>{
    reject(e)
  })
  })

};

const closeTab = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
  props.param.preId&&_this.$flexTabs.refresh(props.param.preId)
}

const render = () => {
  if(state.loading){
    return null;
  }
  return (
      <TopFixed
      button={<>
        <Button type="success" onClick={saveDataWithoutValidate}>暂存</Button>
        <Button onClick={saveAllData} type="primary" style={{ marginLeft: '10px' }}>保存</Button>
      </>}
      >

        <Fieldset legend={"品牌基本信息"} toggle={false}  showArrow={false}>
          <DetailInfo
              dataFormId="brand-BrandInfo"
              formReady={formReady}
              params={{brandId: props.param.brandId}}
              contextPath={'Prod'}
              saveMessageEnable={false}
          />
        </Fieldset>
        {getPermissions('B413')&& <BrandDealerList brandId = {props.param.brandId} saveInfo = {saveInfo}/>}
        <CommonDocListItemList
            objectId={props.param.brandId}
            objectType={"Brand"}
            hideHistory={true}
        />
      </TopFixed>
  );
};

defineExpose({
  saveInfo
})
</script>

<style lang="less"></style>
