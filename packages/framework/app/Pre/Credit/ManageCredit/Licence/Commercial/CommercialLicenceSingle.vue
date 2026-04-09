<template>
  <component :is='_renderCommercialLicenceSingle'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading"])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('licenceType','commercial')

  initBizCat();
}

//业务方向
const initBizCat = ()=>{
  // let bigDict = _this.voInfo.getDictItems('bizDirectBig');
  // _this.voInfo.setItemDict('bizDirectBig',()=>{
  //   return bigDict.filter(item => ['01', '02'].contains(item.code));
  // })
  //let smallDict = _this.voInfo.getDictItems('bizDirectSmall');
  //_this.smallDict = smallDict;
  let segDict = _this.voInfo.getDictItems('bizDirectSeg');
  _this.segDict = segDict;

  // if (!props.reading) {
  //   let bizType = _this.voInfo.getValue('licenceBizType');
  //   if (!bizType) {
  //     _this.voInfo.setItemDict('bizDirectSmall',null)
  //     _this.voInfo.setItemDict('bizDirectSeg',null)
  //   }
  // }
}

const bizTypeOnchange = (value) => {
  if(props.reading){return;}
  //_this.voInfo.setValue('bizDirectSmall',null);
  _this.voInfo.setValue('bizDirectSeg',null);
  //changeSmallDict();
}

// const changeSmallDict=()=>{
//   if(props.reading){return;}
//   let bizType = _this.voInfo.getValue('licenceBizType');
//   // 医疗卫生服务 0101  ,生活美容 0102 , 宠物诊疗 0103 , 药械制造 0104 , CXO 0105 , 检验检测 0106 金属加工 0201、塑胶加工 0202、纺织加工 0203、电子加工 0204、印刷包装 0205；其他 0206
//   if(bizType.indexOf('DIRECT_LEASE_MOV_DOM')!==-1||bizType.indexOf('DIRECT_LEASE_MOV_EXT')!==-1||bizType.indexOf('DIRECT_LEASE_IMMOV')!==-1||bizType.indexOf('FORMAL_BACK_LEASE_INVOICE')!==-1||bizType.indexOf('FORMAL_BACK_LEASE_NON_INVOICE')!==-1||bizType.indexOf('BACK_OF_NEW_LEASE_MOV')!==-1){
//     _this.voInfo.setItemDict('bizDirectSmall',()=>{
//       return _this.smallDict.filter(item => ['0101', '0102','0103','0104','0105','0106','0201','0202','0203','0204','0205','0206'].contains(item.code));
//     });
//   }else
//   //  医疗卫生服务 0101 金属加工 0201、塑胶加工 0202、纺织加工 0203、电子加工 0204、印刷包装 0205
//   if(bizType.indexOf('BACK_LEASE_MOV')!==-1||bizType.indexOf('BACK_LEASE_IMMOV')!==-1){
//     _this.voInfo.setItemDict('bizDirectSmall',()=>{
//       return _this.smallDict.filter(item => ['0101','0201','0202','0203','0204','0205'].contains(item.code));
//     });
//   }
// }

const bizDirectionSmallOnchange = (value)=>{
  if(props.reading){return;}
  if (!value) {
    _this.voInfo.setValue('bizDirectSeg',null);
    _this.voInfo.setItemDict('bizDirectSeg',[]);
    return;
  }

  const dataArr = value.split(",");
  const dictItems = _this.smallDict.filter(item => dataArr.contains(item['code']));
  _this.voInfo.setItemDict('bizDirectSeg', _this.segDict.filter(item => {
    for(let i = 0; i < dictItems.length;i++) {
      let dictItem = dictItems[i];
      if (item['sortCode'].startsWith(dictItem['sortCode'])) {
        return true;
      }
    }
    return false;
  }))
}

const iconClick=()=>{
  return false;
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemOnChange('licenceBizType', (value) => bizTypeOnchange(value));
  //_this.voInfo.setItemOnChange('bizDirectSmall', (value) => bizDirectionSmallOnchange(value));
  let bizDirectSegDict = toRaw(_this.voInfo.getDictItems('bizDirectSeg'))
  _this.voInfo.setItemSuffix('productName', () => {
    return (
      <DataTablePicker
        dataFormId="product-prodQueryToolsList"
        majorKey={'productId'}
        iconClick={iconClick}
        contextPath="prod"
        selectionType={"multiple"}
        pageSize={10}
        title = '请选择金融产品'
        onOk={(e, rows) => {
          if(rows){
            _this.voInfo.setData({
              productIList: rows,
              productName :rows.map(r=>r.productName).join(',')
            });
            
          }
        }}
      />
    );
  }); 
  _this.voInfo.setItemTemplate('bizDirectSeg',(text)=>{
     return  <TreeSelect
        options={bizDirectSegDict} // 自定义数据的时候，可以使用这种方式导入
        nodeTitle={"name"}
        reading={props.readOnly}
        disabled={props.readOnly}
        nodeKey={"code"}
        value={text&&text.split(',') || []}
        multiple={true}
        treeCheckable={!props.readOnly}
        treeDefaultExpandAll={true}
        onChange={changBizDirectSeg}
        // showCheckedStrategy={'SHOW_PARENT'}
    ></TreeSelect>
  })
}
const changBizDirectSeg=(value)=>{
  _this.voInfo.setValue('bizDirectSeg',value.join(','))
}
const saveCommercialLicenceSingle = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      cb(err, values)
    }
    
  })
}

const _renderCommercialLicenceSingle = () => {
  return (
      <DetailInfo
          dataFormId="credit-LicenceSingleCommercial"
          contextPath={'pre'}
          dataReady={dataReady}
          formReady={formReady}
          params={{id: props.param.licenceId,licenceType:'commercial'}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveCommercialLicenceSingle
})
</script>
<style lang='less'>

</style>
