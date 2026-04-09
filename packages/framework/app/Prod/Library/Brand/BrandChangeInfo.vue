<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {useAppStore} from "@/stores/app";
import {DataTable, TreeSelect, Fieldset, Upload, Message} from "@amix/components";
import CommonDocListItemList from "../../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue";
import EquipPriceBefore from "../Equip/Processor/EquipPriceBefore.vue";
import BrandChangeRatingInfo from "./BrandChangeRatingInfo.vue";
import { nextTick } from "vue";
const store = useAppStore();
const _this = getCurrentInstance().proxy;
const props = defineProps(['param','readOnly']);
const state = reactive({
  equipmentTypeItems: [],
  treeSelectValue: [],
  treeSelectListValue:[],
  loading: true,
  isSave:false,
  infoReady:false,
  ...props
})
state.props = props.param


onMounted(() => {
  // _this.$rest.get('/brand/equipmentType/tree').then((data) => {

  //     state.equipmentTypeItems = data;
  // })

  _this.$rest.get(`/brand/equipmentType/tree/level`).then(data=>{
    state.equipmentTypeItems = data;
    state.loading =false;
  })
})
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
const infoBeforeFormReady = (voInfo) => {
  _this.beforeVoInfo = voInfo;
  state.infoReady =true
  _this.beforeVoInfo.setItemTemplate('equipmentType', (value) => {
    return <div style={{width:'100%'}}><TreeSelect
        options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        nodeKey={"code"}
        reading={true}
        onChange={(value) => treeChangeBefore(value)}
        value={value?.split(',')}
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


const infoAfterFormReady = (voInfo) => {
  _this.afterVoInfo = voInfo;

  _this.afterVoInfo.setItemTemplate('establishedTime',(text)=>{
    return <YearPicker disabledDate={disabledDate}/>
  })
  let existEquipMentTypeList =_this.afterVoInfo.getValue('lastType')
  const equipmentType = _this.afterVoInfo.getValue("equipmentType")
  state.treeSelectValue = equipmentType?.split(',');
  let source=genEquipmentTypeItems(state.equipmentTypeItems,existEquipMentTypeList);
  source=updateParentDisabledStatus(source);
  _this.afterVoInfo.setItemTemplate('equipmentType', () => {
    return <div style={{width: '100%'}}><TreeSelect
        options={source} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        nodeKey={"code"}
        reading={props.readOnly}
        onChange={(value) => treeChangeAfter(value)}
        value={state.treeSelectValue || []}
        dictCodeTreeLeafOnly
        multiple={false}
        treeCheckable={true}
        treeDefaultExpandAll={true}
        // showCheckedStrategy={'SHOW_PARENT'}
        maxTagCount={1}
        showSearch={false}
        placeholder={'请选择设备'}
    ></TreeSelect></div>
  });
};
//变更说明
const formReady2 = (voInfo) => {
  _this.voInfo2 = voInfo;
}


const brandSelectorFormReady=(voList)=>{
  _this.brandList=voList
}
const _quickSearch = (record) => {
  _this.$openModal(<DataTable  params={{ratingId:'4938327213944603624'}} title dataFormId="brand-SelectBrandList" formReady={brandSelectorFormReady}/>, {
    title: '请选择品牌',
    width:'50%',
    defaultButton: true,
    onOk: (modal) => {
      modal.close();
      addBrandRatingData(_this.brandList.getSelectedRows(),record).then((res) => {
        tableRefresh();
      }).catch((err) => {
        Message.warn(err.message);
      });
    },
  })
}

const addBrandRatingData=(rows,record)=>{
  console.log(rows)
  console.log(_this.brandList.getData())
  debugger
return null
}

const brandListFormReady = (brandVoList) => {
  _this.brandVoList = brandVoList;
  brandVoList.setColumnTemplate('equipmentType', (text, record) => {
    return  <TreeSelect
        options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        reading={true}
        disabled={true}
        nodeKey={"code"}
        value={record.equipmentType&&record.equipmentType.split(',') || []}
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


const flatData = (data) =>{
  let result = []
  data.forEach(item=>{
    let flatItem = {...item};
    delete flatItem.children;
    result.push(flatItem)
    if(item.children&&item.children.length>0){
      result = result.concat(flatData(item.children))
    }
  })
  return result;
}
const formReady3 = (voList) => {
  _this.voList = voList;
  if (!props.readOnly){
    _this.voList.addButton([{
      name:'编辑',
      selectBind:true,
      type:'primary',
      onclick:updateRatingData
    }])
  }
  let equipmentType = _this.beforeVoInfo.getValue('equipmentType');
  let equipmentTypeDict = flatData(_this.voList.getColumnDict('equipmentType'))

  _this.voList.setColumnTemplate('equipmentType',(text)=>{
    if(!text){
      return <span></span>
    }
    let equipmentTypeList = text.split(',').map((i,index)=>{
      console.log(getNameByCodes(i));
      if(index+1===text.split(',').length){
        if(equipmentType&&equipmentType.split(',').includes(i)) {
          return <span>{getNameByCodes(i)}</span>
        } else {
          return  <span style={{color: 'red'}}>{getNameByCodes(i)}</span>
        }
      }
      if(equipmentType&&equipmentType.split(',').includes(i)) {
        return <span>{getNameByCodes(i)},</span>
      } else {
        return <span style={{color: 'red'}}>{getNameByCodes(i)},</span>
      }
    })
    return (<Tooltip title={equipmentTypeList}><div style={{width:'700px',overflow:'hidden',textOverflow:'ellipsis'}}>{equipmentTypeList}</div></Tooltip>)
  })
  if (!props.readOnly){
    // _this.voList.setColumnTemplate('operation', (text, record,index) => {
    //   return <a onClick={() => addBrandRow(record)}>添加一行</a>
    // });
    _this.voList.setColumnTemplate('operation', (text, record,index) => {
      return voList.mergeColumns(()=><div><a onClick={() => addBrandRow(record)}>添加一行</a></div>,'operation','brandId')(text,record,index)

    });
  }
  if (!props.readOnly){
    _this.voList.addButton([{
      name: '删除',
      type: "primary",
      selectBind: true,
      onclick: doRemoveData
    }])
  }

}
const updateRatingData=()=>{
  const selectedRows = _this.voList.getSelectedRows()
  console.log(selectedRows[0])
  if (selectedRows.length > 1) {
    _this.$Message.error("只能选择修改一条记录");
    return;
  }
  _this.$rest.get(`/brand/filterEquipmentType/${props.param.recordId}`).then(data=>{
    _this.$openModal(<BrandChangeRatingInfo {...props} equipmentTypeItems={data} brandRatingChangeId = {selectedRows[0].brandRatingChangeId} brandId={props.param.brandId} recordId={props.param.recordId }  isDomestic={_this.afterVoInfo.getValue("isDomestic")}  readOnly = {true}/>, {
      defaultButton: true,
      title: '修改品牌评级',
      onOk: (modal, component, btn) => {
        debugger
        console.log(component)
        component.saveInfo().then(res=>{
          modal.close();
          tableRefresh()
          _this.afterVoInfo.refresh(undefined,()=>{
            infoAfterFormReady(_this.afterVoInfo)
          })
        }).catch(e=>{
          _this.$Message.warn('保存失败！')
        })

      }
    })
  })

}
const addBrandRow = (record) => {
  _this.$rest.post('/brand/addBrandEquipRating',record).then((data) => {
    tableRefresh();
  })
}
const genEquipmentTypeItems=(equipmentTypeItems,existEquipMentTypeList)=>{
  let result = equipmentTypeItems.map(i=>{
   
    if(i.children&&i.children.length>0){
      return {...i,children:genEquipmentTypeItems(i.children,existEquipMentTypeList)}
    }else{
      if(existEquipMentTypeList.includes(i.code)){
      return {...i,disabled:true}
    }else{
      return i
    }
    }
  })
  return result
}
//当节点下的所有子节点都禁用的时候，把该父节点改为禁用
function updateParentDisabledStatus(data) {
  return data.map(item => {
    // 如果该节点有子节点，则递归处理子节点
    if (item.children && item.children.length > 0) {
      // 递归更新子节点状态
      item.children = updateParentDisabledStatus(item.children);

      // 判断子节点是否全部 disabled 为 true
      const allChildrenDisabled = item.children.every(child => child.disabled === true);
    
      // 如果子节点都被禁用，则将父节点的 disabled 设置为 true,且不允许选择
      if (allChildrenDisabled) {
        item.disabled = true;
        item.checkable = false;
      }
    }
    return item;
  });
}
const dataReady3 = async (voList) => {

}

const brandListTableChange=(record,code)=>{
  if(code==='isRelatedRating'){
    if (record.isRelatedRating==='Y'){ //是否关联评级 Y
      _this.voList.setColumnsReadOnly(['brandEquipRating'])
    }
    else{
      _this.voList.setColumnsEditMode(['brandEquipRating'])
    }
  }
}
const doRemoveData = (e, setArg) => {
  const listData=_this.voList.getData();
  const selectRows = _this.voList.getSelectedRows();
  if (selectRows.length >= 1) {
    _this.$Modal.confirm({
      title: '删除确认',
      content: `您确定删除吗`,
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        if (listData.length-selectRows.length>=1){
          const ids=selectRows.map(row=>row.brandRatingChangeId);
          _this.$rest.post('/brand/deleteByIds',{
            ids
          }).then((res)=>{
            if (res.code==='00000000'){
              _this.$Message.info("删除成功");
              tableRefresh()
              _this.afterVoInfo.refresh(undefined,()=>{
                infoAfterFormReady(_this.afterVoInfo)
              })
            }else{
              _this.$Message.info("删除失败");
            }
          })
        }else {
          _this.$Message.info("至少需要保留一条品牌数据");
        }
      }
    });
  }
}
const tableRefresh = () => {
  _this.voList.refresh()
}
const treeChangeAfter = (value) => {
  state.treeSelectValue = value || [];  
  _this.afterVoInfo.setValue("equipmentType", value.join(','));

  //保存品牌变更后的信息（保存用户选择的设备分类）
  _this.afterVoInfo.invoke('saveBrandChangeData',{
      descriptionData:_this.voInfo2.getData(),
      baseBrandInfoData:_this.afterVoInfo.getData(),
      // brandListData:_this.voList.getData(),
      recordId:props.param.recordId
    }).catch(e=> {
      _this.$Message.error(e.message)
      return false
  });
}
const treeChangeBefore = (value) => {
  // state.treeSelectValue = value || [];
  // _this.beforeVoInfo.setValue("equipmentType", value.join(','));
}
const treeChange2 = (value,record) => {
  record.equipmentType=value
}

const saveInfo = () => {
  return _this.afterVoInfo.saveData(null, {
    modifyFlag: state.param.modifyFlag,
    optionType: props.param.optionType
  }).then(() => {
    state.param.modifyFlag = '0';
  });
}
const saveData = () => {
      _this.afterVoInfo.invoke('saveBrandChangeData',{
        descriptionData:_this.voInfo2.getData(),
        baseBrandInfoData:_this.afterVoInfo.getData(),
        brandListData:_this.voList.getData(),
        recordId:props.param.recordId
      }).catch(e=> {
        _this.$Message.error(e.message)
        return false
      });
};


// 设置不可选的日期
const disabledDate = (current) => {
  return current &&current>dayjs().endOf('year')
}
const closeTab = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
}


//文件下载
const beforeDownloadFile = (fileId) => {
  if (!fileId) {
    _this.$Message.info(langData.base.appframe.common.pleaseUploadFiles)
    return false
  }
}

const getBatchData=()=>{
  const result={};
  result.desData=_this.voInfo2.getData();
  result.baseData=_this.afterVoInfo.getData();
  result.beforeData=_this.beforeVoInfo.getData();
  result.pgData=_this.voList.getData();
  result.recordId=props.param.recordId
  return result;
}
const validate = (cb)=>{
  _this.afterVoInfo.validate(err=>{
  if(!err){
    _this.voInfo2.validate(e=>{
      if(!e){
        cb&&cb()
      }else{
        _this.$Message.warn('必输项未填写，请检查！')
      }
    })
  }else{
    _this.$Message.warn('必输项未填写，请检查！')
  }
  })
}



const render = () => {
  if(state.equipmentTypeItems.length===0){
    return null
  }

  return<div>
    <Fieldset legend={"变更说明"} toggle={false}  showArrow={false}>
      <DetailInfo
          dataFormId="brand-ChangeDescription"
          formReady={formReady2}
          reading={props.readOnly}
          params={{recordId: props.param.recordId}}
          contextPath={'Prod'}
      />
    </Fieldset>
    <Fieldset legend={"品牌基本信息"} toggle={false}  showArrow={false}>
      <Row>
        <Col span={12} class={'colLeft'}>
          <div>变更前</div>
          <DetailInfo
              dataFormId="brand-BrandInfo_Change_Before"
              formReady={infoBeforeFormReady}
              params={{recordId: props.param.recordId,brandId: props.param.brandId}}
              readOnly={true}
              contextPath={'Prod'}
          />
        </Col>
        <Col span={12} class={'colLeft'}>
          <div>变更后</div>
        {state.infoReady&&<DetailInfo
              dataFormId="brand-BrandInfo_Change_After"
              formReady={infoAfterFormReady}
              reading={props.readOnly}
              params={{recordId: props.param.recordId,brandId: props.param.brandId}}
              contextPath={'Prod'}
          />}
        </Col>
      </Row>
    </Fieldset>

    {state.infoReady&&<Fieldset legend={"评级列表"} toggle={false}  showArrow={false}>
      <DataTable
          dataFormId="brand-brandList_change"
          formReady={formReady3}
          dataReady={dataReady3}
          getInfoData={getBatchData}
          params={{recordId: props.param.recordId}}
          readOnly={props.readOnly}
          onChange={brandListTableChange}
          contextPath={'Prod'}
          saveMessageEnable={false}
      />
    </Fieldset>}

  </div>

}

defineExpose({
  getBatchData,
  saveData,
  validate:validate
})
</script>

<style lang="less"></style>
