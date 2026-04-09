<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {useAppStore} from "@/stores/app";
import {TreeSelect} from "@amix/components";
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";
import {Radio} from 'ant-design-vue';
const store = useAppStore();
const _this = getCurrentInstance().proxy;
const props = defineProps(['param']);
const state = reactive({
  equipmentTypeItems:[],
  treeSelectValue:[],
  loading:true,
  ...props,
  radio:'1'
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
          reading={true}
          onChange={(value) => treeChange(value)}
          value={state.treeSelectValue || []}
          dictCodeTreeLeafOnly
          multiple={true}
          treeCheckable={true}
          treeDefaultExpandAll={true}
          // showCheckedStrategy={'SHOW_PARENT'}
          maxTagCount={2}
          showSearch={false}
          placeholder={'请选择设备'}
      ></TreeSelect></div>
    });
};

const brandEquipFormReady = (voList) => {
  _this.voList = voList;
  voList.setColumnTemplate('equipmentType', (text, record) => {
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
};

const brandDealerFormReady = (voList) => {
  _this.brandDealerVoList = voList;
  _this.brandDealerVoList.setColumnTemplate('authCertName', (text, record, i) => {
    let fileList = undefined
    if(record.authCertUrl&&record.authCertUrl.value){
      fileList = JSON.parse(record.authCertUrl.value)
      return (<div>
            {fileList.map(item=>{
              return <div>
                <a onClick={() => lastBaseFileOpen(item)}>{item.auth_cert_name}</a><Icon type='gy-download' style={{marginLeft:'10px'}}onClick={()=>downloadItem(item)}/>
              </div>
            })}
          </div>
      )
    }else{
      return  <div></div>
    }
  })
}

const downloadItem = (row)=>{
  _this.$rest.download(`/file/opr/downloadFileByFileId/${row.auth_cert_url}`, 'get' ,{},{},{},'config');
}

const lastBaseFileOpen =(record) =>{
  _this.$previewDocument({fileId:record.auth_cert_url,fileName:record.auth_cert_name})
}


const baseFileOpen =(text, record, i) =>{
  _this.$previewDocument({fileId:record.authCertUrl,fileName:record.authCertName})
}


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

const saveInfo = () => {
  return _this.voInfo.saveData(null,{modifyFlag : state.param.modifyFlag,optionType:props.param.optionType}).then(()=>{
    state.param.modifyFlag = '0';
  });
}

const saveDataWithoutValidate = () => {
  return _this.voInfo.saveWithoutValidate(null,{temporaryFlag:'1',modifyFlag : state.param.modifyFlag,optionType:props.param.optionType}).then(()=>{
    state.param.modifyFlag = '0';
  });
};

const radioChange = (e) => {
  state.radio = e.target.value
}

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
        <Fieldset legend={"品牌基本信息"} toggle={false} expanded={true} showArrow={false}>
          <DetailInfo
              dataFormId="brand-BrandHisDetail"
              formReady={formReady}
              reading={true}
              params={{brandRecordId: props.param.brandRecordId}}
              contextPath={'Prod'}
          />
        </Fieldset>
        <Fieldset legend={"品牌设备评级"} tips={"同一品牌可按设备分类区分不同的品牌设备评级"} >
          <DataTable
              dataFormId="brand-BrandEquipRatingHisDetailList"
              formReady={brandEquipFormReady}
              params={{brandRecordId: props.param.brandRecordId,brandId: props.param.brandId,approvalStatus: props.param.approvalStatus}}
              contextPath={'Prod'}
          />
        </Fieldset>
        <Fieldset legend={"关联品牌"}>
          <DataTable
              dataFormId="brand-RelatedBrandList"
              params={{brandId: props.param.brandId}}
              contextPath={'Prod'}
          />
        </Fieldset>
        <Fieldset legend={"品牌经销商列表"}>
          <Radio.Group  onChange={radioChange} value={state.radio}>
            <Radio value={"1"}>仅看有效</Radio>
            <Radio value={'2'}>查看所有</Radio>
          </Radio.Group>
          <DataTable
              dataFormId="brand-BrandDealerDetailList"
              formReady={brandDealerFormReady}
              params={{ brandId : props.param.brandId,type:state.radio}}
              pageSize={15}
              contextPath={'Prod'}
          />
        </Fieldset>
        <CommonDocListItemList
            objectId={props.param.brandId}
            objectType={"Brand"}
            hideHistory={true}
            readOnly = {true}
        />
      </div>
  );
};
</script>

<style lang="less"></style>
