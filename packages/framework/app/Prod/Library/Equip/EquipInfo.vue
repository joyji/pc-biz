<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {Fieldset, DataTablePicker, DataTable, Message} from "@amix/components";
import {useAppStore} from "@/stores/app";
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";
const _this = getCurrentInstance().proxy;
const store = useAppStore();
const props = defineProps(['equipId','operationType','modifyFlag','readOnly','preId','equipRecordId']);
const state = reactive({
  equipmentTypeItems:[],
  classifyLevelTwoItems:[],
  classifyLevelThreeItems:[],
  classifyLevelFourItems:[],
  params:{
    ...props
  },
  equipCode:null,
  readOnly:props.readOnly || props.operationType === 'Storage'
});
const priceInfoRef=ref();

onMounted(()=>{
  _this.$rest.get('/brand/equipmentType/tree').then(data=>{
    state.equipmentTypeItems = data;
  })

})

const onBlur = (e)=>{
  const brandName = e.target.value
  brandName && _this.$rest.get(`/brand/getBrandByName/${brandName}`, {}, {}, 'prod').then(res => {
    if (res && res.code === '00000000') {
      _this.voInfoDetail.setValue('brandId', res?.data?.brandId?res?.data?.brandId:null);
      _this.voInfoDetail.setValue('brandCode', res?.data?.brandCode?res?.data?.brandCode:null);
    }
  });
}

const formReady = (voInfo) => {
  _this.voInfoDetail = voInfo;
  state.equipCode = _this.voInfoDetail.getValue('equipCode')
  if (props.operationType === 'Register') {
    _this.voInfoDetail.setValueReadonly('priceLowerLimit', true);
    _this.voInfoDetail.setValueReadonly('priceUpperLimit', true);
    _this.voInfoDetail.setValueReadonly('isDealerAuthCert', true);
  }
  initClassifyLevel();
  _this.voInfoDetail.setItemOnChange('brandName', () => brandNameChangeEvent());
  _this.voInfoDetail.setItemOnChange('classifyLevelOne', value => classifyLevelOneChangeEvent(value));
  _this.voInfoDetail.setItemOnChange('classifyLevelTwo', value => classifyLevelTwoChangeEvent(value));
  _this.voInfoDetail.setItemOnChange('classifyLevelThree', value => classifyLevelThreeChangeEvent(value));

  if (!props.readOnly){
    _this.voInfoDetail.setItemTemplate('brandName',(text,record)=>{return <Input value={text} onChange={(e)=>{_this.voInfoDetail.setValue('brandName',e.target.value)}} onBlur={onBlur}/>})
  }

  medEquipTypeChangeEvent(_this.voInfoDetail.getValue('medEquipType'))
  _this.voInfoDetail.setItemOnChange('medEquipType', value => medEquipTypeChangeEvent(value));
  if (!props.readOnly){
    if (props.operationType !== 'Register' && props.operationType !== 'Storage') {
      _this.voInfoDetail.setItemSuffix("equipCode", () => {
        return (
            <DataTablePicker
                dataFormId="equip-EquipSelector"
                pageSize={5}
                title="请选择设备"
                onOk={(e, row) => {
                  state.params.equipId = row.equipId;
                  state.params.operationType = 'Modify';
                  state.params.modifyFlag = '1';
                }}
            />
        );
      });
    }
    if (props.operationType !== 'Storage'){
      _this.voInfoDetail.setItemSuffix("manufacturerCode", () => {
        return (
            <DataTablePicker
                dataFormId="cust-ManufacturerSelector"
                pageSize={5}
                hideAdBtn={true}
                contextPath={'cust'}
                title="请选择生产商"
                onOk={(e, row) => {
                  row && _this.voInfoDetail.setData({
                    manufacturerId: row.id,
                    manufacturerCode: row.custCode,
                    manufacturerName: row.custName
                  });
                }}
            />
        );
      });
      _this.voInfoDetail.setItemSuffix("brandName", () => {
        return (
            <DataTablePicker
                dataFormId="equip-BrandSelector"
                dataReady={dataReadyBrandList}
                hiddenTooltipColumns={['equipmentType']}
                pageSize={5}
                hideAdBtn={true}
                title="请选择品牌"
                onOk={(e, row) => {
                  row && _this.voInfoDetail.setData({
                    brandId: row.brandId,
                    brandName: row.brandName,
                    brandCode: row.brandCode,
                    brandTag:true
                  });
                }}
            />
        );
      });
    }
  }
};

const unSignContractListFormReady = (voList) => {
  _this.unSignContractList = voList;
  _this.unSignContractList.setColumnTemplate("projNo",(text, record, index) => {
    return (
        <A onClick={()=>{
          clickProjName(record);
        }}>{text}</A>
    )
  })
  _this.unSignContractList.setColumnTemplate("contractNo",(text, record, index) => {
    return (
        <A onClick={()=>{
          clickContractNo(record)
        }}>{text}</A>
    )
  })
};

const clickProjName=(record)=>{
  const workflowTask = {
    // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
    taskDefKey : "manageCreditFlowXXXX"
  };
  _this.$rest.get(`/credit/getProcId/${record.projNo}`, {},undefined,'pre').then(res =>{
    _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
      projManageId: record.projManageId,
      projNo:record.projNo,
      procId: res,
      workflowTask,
      readOnly: true
    })
  });
}

const signContractListFormReady = (voList) => {
  _this.signContractList = voList;
  _this.signContractList.setColumnTemplate("projNo",(text, record, index) => {
    return (
        <A onClick={()=>{
          clickContractNo(record)
        }}>{text}</A>
    )
  })
  _this.signContractList.setColumnTemplate("contractNo",(text, record, index) => {
    return (
        <A onClick={()=>{
          clickContractNo(record)
        }}>{text}</A>
    )
  })
};

const clickContractNo = (record) => {
  _this.$rest
      .get("/contract/verifyContractStage", {
        contractId: record.contractId
      },undefined,"after")
      .then((res) => {
        const data = res.data;
        _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
          contractApplyId: data.contractApplyId,
          contractStage: data.contractStage,
          contractId: data.contractId,
          supplierId: data.supplierId,
          projManageId: data.projManageId,
          custName: data.custName,
          projNo: data.projNo,
          contractNo: data.contractNo,
          custId: data.custId,
        });

      })
      .catch((error) => {
        // 处理异常
        console.error(error)
        _this.$Message.error(error.message)
      });
}

const dataReadyBrandList = (voList) => {
  _this.brandVoList = voList;
  _this.brandVoList.setColumnTemplate('equipmentType', (text, record) => {
    let result = getNameByCodes(record.equipmentType);
    return <AutoTooltip title={result}><div class='pnlEquipmentType'>{result}</div></AutoTooltip> ;
    // return  <TreeSelect
    //     options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
    //     nodeTitle={"name"}
    //     reading={true}
    //     disabled={true}
    //     nodeKey={"code"}
    //     value={record.equipmentType?.split(',') || []}
    //     item={{
    //       elementUIHint: {
    //         htmlStyle: JSON.stringify({width: '400px'}),
    //       },
    //     }}
    //     multiple={true}
    //     treeCheckable={false}
    //     treeDefaultExpandAll={true}
    //     // showCheckedStrategy={'SHOW_PARENT'}
    //     maxTagCount={3}
    // ></TreeSelect>
  });
}

function getNameByCodes(codes) {
  if(!codes) return "--"
  // 保存结果的对象，以code为键，name为值
  const results = {};
  const resultNames=[];

  // 递归查找函数
  function recursiveSearch(node, parentName = '') {
    // 如果当前节点的code在目标codes中，构建对应的name
    if (codes.includes(node.code)) {
      let currentName = node.name;
      if (parentName) {
        // 拼接父级name + 当前节点的name
        currentName = `${parentName}-${currentName}`;
      }
      results[node.code] = currentName;
      resultNames.push(currentName)
    }

    // 递归遍历子节点
    if (node.children && node.children.length > 0) {
      node.children.forEach(child => {
        // 传递当前节点的name作为父级name
        recursiveSearch(child, node.name);
      });
    }
  }

  // 遍历tree的根节点
  state.equipmentTypeItems.forEach(rootNode => {
    recursiveSearch(rootNode);
  });
  return resultNames.toString();
}

const saveInfo = () => {
  return new Promise((resolve,reject)=>{
  return _this.voInfoDetail
      .saveData(null, {
        operationType: state.params.operationType,
        modifyFlag: state.params.modifyFlag,
        equipRecordId:state.params.equipRecordId,
        saveFlag:'Y',
      }).then((res) => {
        resolve(res)
      }).catch((e) =>{
        reject(e)
      });
  }) 
      
};

const saveDataWithoutValidate = () => {
  return new Promise((resolve,reject)=>{
    _this.voInfoDetail.saveWithoutValidate(null,{
      temporaryFlag:'1',
      operationType: state.params.operationType,
      modifyFlag: state.params.modifyFlag,
      equipRecordId:state.params.equipRecordId,
      saveFlag:'N',
    }).then(res => {
      state.params.modifyFlag = '0';
      resolve(res)
    });
  })
};

const initClassifyLevel = () =>{
  const classifyLevelOne = _this.voInfoDetail.getValue('classifyLevelOne');
  const classifyLevelTwo = _this.voInfoDetail.getValue('classifyLevelTwo');
  const classifyLevelThree = _this.voInfoDetail.getValue('classifyLevelThree');
  if (classifyLevelOne === '100000'){
    _this.voInfoDetail.setItemRequired('medEquipType', true);
  }else {
    _this.voInfoDetail.setItemRequired('medEquipType', false);
    _this.voInfoDetail.setValueReadonly('medEquipType', true);
    _this.voInfoDetail.setValueReadonly('medDeviceRegCode', true);
    _this.voInfoDetail.setValueReadonly('medDeviceRegStartDate', true);
    _this.voInfoDetail.setValueReadonly('medDeviceRegEndDate', true);
  }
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

const brandNameChangeEvent = () =>{
  if (!_this.voInfoDetail.getValue('brandTag')){
    _this.voInfoDetail.setValue('brandId','');
  }else{
    _this.voInfoDetail.setValue('brandTag',false)
  }
}

// 一级分类监听事件
const classifyLevelOneChangeEvent = (value) =>{
  if (value !== null){
    _this.voInfoDetail.setData({
      classifyLevelTwo: null,
      classifyLevelThree: null,
      classifyLevelFour: null
    });
  }
  if (value !== '100000'){
    _this.voInfoDetail.setItemRequired('medEquipType', false);
    _this.voInfoDetail.setValueReadonly('medEquipType', true);
    _this.voInfoDetail.setValueReadonly('medDeviceRegCode', true);
    _this.voInfoDetail.setValueReadonly('medDeviceRegStartDate', true);
    _this.voInfoDetail.setValueReadonly('medDeviceRegEndDate', true);
    _this.voInfoDetail.setData({
      medDeviceRegCode: null,
      medDeviceRegStartDate: null,
      medDeviceRegEndDate: null,
      medEquipType: null
    });
  }else {
    _this.voInfoDetail.setItemRequired('medEquipType', true);
    _this.voInfoDetail.setValueReadonly('medEquipType', false);
    _this.voInfoDetail.setValueReadonly('medDeviceRegCode', false);
    _this.voInfoDetail.setValueReadonly('medDeviceRegStartDate', false);
    _this.voInfoDetail.setValueReadonly('medDeviceRegEndDate', false);
  }
  _this.voInfoDetail.setItemDict('classifyLevelTwo',()=>{
    state.classifyLevelTwoItems = state.equipmentTypeItems.filter(item => item.code === value)[0]?.children||[];
    return state.classifyLevelTwoItems;
  });
}

// 二级分类监听事件
const classifyLevelTwoChangeEvent = (value) =>{
  if (value !== null){
    _this.voInfoDetail.setData({
      classifyLevelThree: null,
      classifyLevelFour: null
    });
  }
  _this.voInfoDetail.setItemDict('classifyLevelThree',()=>{
    state.classifyLevelThreeItems = state.classifyLevelTwoItems?.filter(item => item.code === value)[0]?.children||[];
    return state.classifyLevelThreeItems;
  })
}

// 三级分类监听事件
const classifyLevelThreeChangeEvent = (value) =>{
  if (value !== null){
    _this.voInfoDetail.setValue('classifyLevelFour',null);
  }
  _this.voInfoDetail.setItemDict('classifyLevelFour',()=>{
    state.classifyLevelFourItems = state.classifyLevelThreeItems?.filter(item => item.code === value)[0]?.children||[];
    return state.classifyLevelFourItems;
  })
}

// 医疗设备分类监听事件
const medEquipTypeChangeEvent = (value) =>{
  if (['TwoCategory','ThreeCategory'].includes(value)){
    _this.voInfoDetail.setItemRequired('medDeviceRegCode', true);
    _this.voInfoDetail.setItemRequired('medDeviceRegStartDate', true);
    _this.voInfoDetail.setItemRequired('medDeviceRegEndDate', true);
  }else {
    _this.voInfoDetail.setItemRequired('medDeviceRegCode', false);
    _this.voInfoDetail.setItemRequired('medDeviceRegStartDate', false);
    _this.voInfoDetail.setItemRequired('medDeviceRegEndDate', false);
  }
}

const formReadyPrice = (voInfo) => {
  _this.voInfoPrice = voInfo;
};


const refresh = () => {
  _this.voInfoDetail.refresh();
  // _this.$refresh()
}

const deleteData = () => {
  return _this.voInfoDetail.invoke("deleteEquip",{equipId :_this.voInfoDetail.getData().equipId});
}

const getValue = (code) => {
  return _this.voInfoDetail.getValue(code);
}

const closeTab = (activeTabId) => {
  _this.$flexTabs.close(props.preId);
}

const applyProcess = () => {
  return _this.voInfoDetail.getData().equipId;
};
const getData = () =>{
  return _this.voInfoDetail.getData();
}
const applyStartProgress = (equipIds,preId) => {
  return _this.voInfoDetail.invoke("startProgress", { equipIds }).then((value) => {
    _this.$flexTabs.close(preId);
    _this.$flexTabs.open("设备入库申请", "Prod/Library/Equip/Progress/EquipStorageProcessor", {
      ...value,
      preId: props.preId
    })
  }).catch((err) => {
    Message.error(err.message);
  });
};

const render = () => {
  if(state.equipmentTypeItems.length===0){
    return null;
  }
  return (
    <div>
      <div style={{height:'12px',background:'rgb(244, 245, 249)'}}></div>
      <DetailInfo
          dataFormId="equip-Detail"
          formReady={formReady}
          params={{equipId:state.params.equipId}}
          saveMessageEnable={false}
          reading={state.readOnly}
          contextPath={'Prod'}
      />
      <CommonDocListItemList
          objectId={state.params.equipId}
          objectType={"Equip"}
          hideHistory={true}
          readOnly={props.readOnly}
      />
      {props.operationType === 'detail'&&state.equipCode&&<>
      <Fieldset legend="未签约合同">
        <DataTable
            dataFormId="contractissue-UnSignContractList"
            formReady={unSignContractListFormReady}
            contextPath={'Mid'}
            pageSize={10}
            params={{equipCode:state.equipCode}}
        />
      </Fieldset>
      <Fieldset legend="已签约合同">
        <DataTable
            dataFormId="contractissue-SignedContractList"
            formReady={signContractListFormReady}
            contextPath={'Mid'}
            pageSize={10}
            params={{equipCode:state.equipCode}}
        />
      </Fieldset></>
      }
    </div>
  );
};
defineExpose({ saveInfo, saveDataWithoutValidate, applyProcess, applyStartProgress,closeTab,deleteData,getValue ,getData});
</script>

<style lang="less"></style>
