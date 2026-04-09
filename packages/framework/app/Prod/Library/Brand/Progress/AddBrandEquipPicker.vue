<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:31:34
 * @LastEditTime: 2022-05-11 18:05:38
 * @LastEditors: xhan4
 * @Description: TaxRateInfo
-->
<template>
  <component :is="render"/>
</template>

<script lang="jsx" setup>
import {Message, TreeSelect} from "@amix/components";

const props = defineProps(["ratingId","ratingRecordId","equipRatingRecordId","readOnly"])
const _this = getCurrentInstance().proxy;
const state = reactive({
  equipmentTypeItems:[],
  dataItems:[],
  treeSelectValue:[],
  loading:false
})

onMounted(()=>{
  _this.$rest.get('/brand/getEquipmentTypeDictTree').then(data=>{
    state.equipmentTypeItems = data.data;
  })

})
_this.roReadOnly = props.readOnly

const formReady = (voinfo) => {
  _this.voinfo = voinfo;
  equipmentTypeChangeEvent(_this.voinfo.getValue('equipmentType'))
  _this.voinfo.setItemOnChange('equipmentType', value => equipmentTypeChangeEvent(value));
  isRelatedRatingChangeEvent(_this.voinfo.getValue('isRelatedRating'))
  _this.voinfo.setItemOnChange('isRelatedRating', value => isRelatedRatingChangeEvent(value));
  // 设置设备评级-设备分类数据
  const brandId = _this.voinfo.getValue('brandId');
  if (brandId !== null){
    setRatingEquipmentTypeItems(_this.voinfo.getValue('brandId'),_this.voinfo.getValue('equipmentType'));
  }
  if (_this.roReadOnly !== true){
    _this.voinfo.setValueReadonly('equipmentType', true);
    _this.voinfo.setItemSuffix('brandName', () => {

      return <DataTablePicker dataFormId="brand-SelectBrandList" hiddenTooltipColumns={['equipmentType']} params={{ratingId: props.ratingId}} dataReady={brandListFormReady} pageSize={10}
                              title="请选择品牌" onOk={(e, row) => {
        row && voinfo.setData({
          brandId: row.brandId,
          brandCode: row.brandCode,
          brandName: row.brandName,
          isDomestic: row.isDomestic
        });
        _this.voinfo.setValueReadonly('equipmentType', false);
        setRatingEquipmentTypeItems(row.brandId,null);
      }}/>;
    });
  }
}

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue("ratingRecordId", props.ratingRecordId);
}

const equipmentTypeChangeEvent = (value) => {
  state.treeSelectValue = value?.split(',') || [];
}

const isRelatedRatingChangeEvent = (value) => {
  const brandId = _this.voinfo.getValue('brandId');
  const isDomestic = _this.voinfo.getValue('isDomestic');
  if (value === 'Y'){
    _this.voinfo.setItemSuffix('relatedBrandName', () => {
      return <DataTablePicker
          dataFormId="brand-SelectRelatedBrandList"
          hiddenTooltipColumns={['equipmentType']}
          dataReady={brandListFormReady} params={{brandId}} pageSize={10}
                              title="请选择关联品牌" onOk={(e, row) => {
        if (row.isDomestic !== isDomestic){
          Message.error("关联评级时国内/国际字段值须一致");
        }else {
          row && _this.voinfo.setData({
            relatedBrandId: row.brandId,
            relatedBrandName: row.brandName,
            brandEquipRating: row.brandEquipRating
          });
        }
      }}/>;
    });
    _this.voinfo.setValueReadonly('brandEquipRating', true);
    _this.voinfo.setItemRequired('relatedBrandName', true);
  }else {
    _this.voinfo.setItemRequired('relatedBrandName', false);
    nextTick(()=>{
      _this.voinfo.setData({
        relatedBrandId: '',
        relatedBrandName: ''
      });
      _this.voinfo.setItemSuffix('relatedBrandName', () => {
        return null;
      });
      _this.voinfo.setValueReadonly('brandEquipRating', false);
    })

    // _this.voinfo.setItemRequired('brandEquipRating', false);
  }
}

const setRatingEquipmentTypeItems = (brandId,value) => {
  state.treeSelectValue = value?.split(',');
  _this.$rest.get(`/brand/equipmentType/tree/${brandId}/${props.ratingId}/${value}`).then(data=>{
    state.dataItems = data;
    _this.voinfo.setItemTemplate('equipmentType', () => {
      return <div style={{width:'100%'}}><TreeSelect
          options={state.dataItems} // 自定义数据的时候，可以使用这种方式导入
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
  })
}

const brandListFormReady = (brandVoList) => {
  _this.brandVoList = brandVoList;
  brandVoList.setColumnTemplate('equipmentType', (text, record) => {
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

const treeChange = (value) => {
  state.treeSelectValue = value || [];
  _this.voinfo.setValue("equipmentType",value.length>0? value.join(','):null);
}
const saveInfo = (cb) => {
  return _this.voinfo.saveData((err, value) => {
    cb && cb(err, value);
  });
}


const render = () => {
  if(state.loading){
    return null;
  }
  return (
      <DetailInfo
          dataFormId="brand-AddBrandEquipRatingPicker"
          params={{equipRatingRecordId: props.equipRatingRecordId}}
          formReady={formReady}
          disabledContainer={true}
          dataReady={dataReady}
          contextPath={'Prod'}
      />
  )
}

defineExpose({
  saveInfo
})
</script>
<style lang="less">
.pnlEquipmentType{
  width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
