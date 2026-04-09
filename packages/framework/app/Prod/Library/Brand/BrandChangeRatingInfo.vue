<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DataTable, DetailInfo, Message, TreeSelect} from "@amix/components";
let _this  = getCurrentInstance().proxy;
const props = defineProps(["readOnly","brandRatingChangeId","brandId","recordId","isDomestic","equipmentTypeItems"]);
const state = reactive({
  equipmentTypeItems: props.equipmentTypeItems,
  treeSelectValue: [],
  treeSelectListValue:[],
  loading: true,
  isSave:false,
  infoReady:false,
  ...props
})




const getData = (voInfo) => {
  return _this.voInfo.getData()
}
const genEquipmentTypeItems=(equipmentTypeItems,existEquipMentTypeList,otherEquipMentTypeList)=>{
  let result =[]
   equipmentTypeItems.map(i=>{

    if(i.children&&i.children.length>0){
      return result.push({...i,children:genEquipmentTypeItems(i.children,existEquipMentTypeList,otherEquipMentTypeList)})
    }else{
      if(!otherEquipMentTypeList.includes(i.code)){
          result.push (i)
      }
      else{
        result.push ({...i,disabled:true})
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
    
      // 如果子节点都被禁用，则将父节点的 disabled 设置为 true
      if (allChildrenDisabled) {
        item.disabled = true;
      }
    }
    return item;
  });
}

const formReady = async (voInfo) => {
  _this.voInfo = voInfo

  const isRelatedRating=_this.voInfo.getValue('isRelatedRating');
const oldEquipmentType = null;//_this.voInfo.getValue('oldEquipmentType');
const otherEquipmentType = _this.voInfo.getValue('otherEquipmentType');
let source=genEquipmentTypeItems(state.equipmentTypeItems,oldEquipmentType?oldEquipmentType.split(','):[],otherEquipmentType?otherEquipmentType.split(','):[]);
source=updateParentDisabledStatus(source);
debugger
  _this.voInfo.setItemTemplate('equipmentType', (value) => {
    return <div style={{width:'100%'}}><TreeSelect
        options={source} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        nodeKey={"code"}  
        onChange={(value) => treeChangeBefore(value)}
        value={value?value.split(','):[]}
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
changeIsRelatedRating(isRelatedRating)
_this.voInfo.setItemOnChange('isRelatedRating',changeIsRelatedRating)


}

const brandListFormReady = (brandVoList) => {
  _this.brandVoList = brandVoList;
  // brandVoList.setColumnTemplate('equipmentType', (text, record) => {
  //   return  <TreeSelect
  //       options={state.equipmentTypeItems} // 自定义数据的时候，可以使用这种方式导入
  //       nodeTitle={"name"}
  //       reading={true}
  //       disabled={true}
  //       nodeKey={"code"}
  //       value={record.equipmentType?.split(',') || []}
  //       item={{
  //         elementUIHint: {
  //           htmlStyle: JSON.stringify({width: '400px'}),
  //         },
  //       }}
  //       multiple={true}
  //       treeCheckable={false}
  //       treeDefaultExpandAll={true}
  //       // showCheckedStrategy={'SHOW_PARENT'}
  //       maxTagCount={3}
  //   ></TreeSelect>
  // });

  _this.brandVoList.setColumnTemplate('equipmentType', (text, record) => {
    let result = getNameByCodes(record.equipmentType);
    return <Tooltip title={result}><div style={{
      width: '250px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    }}>{result}</div></Tooltip> ;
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


const changeIsRelatedRating = (value)=>{
  if (value==='Y'){
    _this.voInfo.setValueReadonly('brandEquipRating', true);
    _this.voInfo.setItemVisible('brandName', true);
    _this.voInfo.setValueReadonly('brandName', true);
    _this.voInfo.setItemRequired('brandName',true)
    _this.voInfo.setItemSuffix('brandName', () => {
      return <DataTablePicker
          hiddenTooltipColumns={'equipmentType'}
          dataFormId="brand-SelectRelatedBrandList" dataReady={brandListFormReady} params={{brandId:'4940679086628406248'}} pageSize={10}
                              title="请选择关联品牌" onOk={(e, row) => {
        console.log(row)
        if (row.isDomestic !== props.isDomestic){
          Message.error("关联评级时国内/国际字段值须一致");
        }else if(row.brandId==props.brandId){
          Message.error("关联评级不可选择当前品牌");
        } else {
          row && _this.voInfo.setData({
            brandId: row.brandId,
            brandName: row.brandName,
            brandEquipRating: row.brandEquipRating
          });
        }
      }}/>;
    });
  }else {
    _this.voInfo.setItemSuffix('brandName',null)
    _this.voInfo.setValueReadonly('brandEquipRating', false);
    _this.voInfo.setItemVisible('brandName', false);
    _this.voInfo.setValueReadonly('brandName', false);
    _this.voInfo.setItemRequired('brandName',false);
    _this.voInfo.setValue('brandName','');
  }
}

const equipmentTypeChangeEvent = (value) => {
  state.treeSelectValue = value?.split(',') || [];
}
const dataReady = async (voList) => {
}

const treeChangeBefore = (value) => {
  state.treeSelectValue = value || [];
  _this.voInfo.setValue("equipmentType", value.join(','));
}

const saveInfo=()=>{
  return new Promise((resolve,reject) => {
    _this.voInfo.validate(error => {
      if (!error) {
        const data=_this.voInfo.getData();
          _this.$rest.post('/brand/saveRatingData',{
          ...data
        }).then(res=>{
          resolve(res)
          }).catch(e=>{
            reject(e)
          })
      }
    })
  })

}
const render = () => {

  return (
      <DetailInfo
          disabledContainer={true}
          dataFormId="brand-brandList_change_info"
          formReady={formReady}
          params={{brandRatingChangeId: props.brandRatingChangeId,recordId:props.recordId}}
          readOnly={true}
          contextPath={'Prod'}
      />
  )
}
defineExpose({
  getData,
  saveInfo
})


</script>