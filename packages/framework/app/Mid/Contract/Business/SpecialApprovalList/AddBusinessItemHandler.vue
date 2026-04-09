<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy;
const props = defineProps(['param','readOnly']);
let insThis = {};
const state = reactive({
  specialBigScene: {},

})
const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
  state.specialBigScene =  insThis.voInfo.getDictItems('specialSmallScene');

  let specialBigScene = insThis.voInfo.getValue("specialBigScene");
  const items = [];
  for(const dict in state.specialBigScene){
    if (specialBigScene === state.specialBigScene[dict].correlation){
      items.push(state.specialBigScene[dict])
    }
  }
  insThis.voInfo.setItemDict('specialSmallScene',items);
  insThis.voInfo.setItemOnChange('specialBigScene', (val) => specialBigSceneOnChange(val));
  if(!props.readOnly) {
    insThis.voInfo.setItemSuffix('contractNo', () => {
      return (
          <DataTablePicker
              dataFormId="business-ContractChooseByNameList"
              // params={{creator:user.id}}
              pageSize={10}
              openAdSearch={true}
              autoClose={true}
              contextPath="mid"
              title='请选择合同'
              onOk={(e, row) => {
                row && insThis.voInfo.setData({
                  contractNo: row.contractNo
                })
              }}
          />
      );
    });
  }

}
const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
  insThis.voInfo.setValue('procId',props.param.procId)
}


const specialBigSceneOnChange = (value) => {
  insThis.voInfo.setValue('specialSmallScene',null);
  // insThis.voInfo.setValue('specialSmallScene', undefined);
  const items = [];
  for(const dict in state.specialBigScene){
    if (value === state.specialBigScene[dict].correlation){
      items.push(state.specialBigScene[dict])
    }
  }
  insThis.voInfo.setItemDict('specialSmallScene',items);
}

const tempSave = (cb) => {
  return new Promise((resolve, reject) => {
    insThis.voInfo.saveWithoutValidate();
    resolve({passed: true})
  });
}

const commit = (cb) => {
  return new Promise((resolve, reject) => {
    insThis.voInfo.validate(error => {
      if (!error) {
        insThis.voInfo.saveData((err, values) => {
          if (err) {
            reject({passed: false, message: '基本信息保存失败'})
          } else {
            // _this.$refresh()
            resolve({passed: true})
          }
        }).catch(err => {
          if(err){
            reject({passed: false, message: err.message || '基本信息保存失败'})
          }else{
            reject({passed: false, message: '基本信息保存失败'})
          }
        })
      }else{
        _this.$Message.error('请完善信息后提交');
      }
    });
  });
}


// const commit =() =>{
//   let allData = insThis.voList.getData();
//   return new Promise((resolve, reject) => {
//     insThis.voInfo.saveData((err, values) => {
//       if (err) {
//         _this.$Message.error(err.message);
//         return Promise.reject();
//       } else {
//         insThis.voList.refresh();
//         resolve();
//       }
//     });
//   }).catch(err => {
//     return Promise.reject();
//   })
// }






// const openA1 = (type) => {
//   _this.$openModal(<RegionModal treeData={state.treeData}selectedValues={state.exhibitionTeamInfo.selectedAllowValues}/>,{
//     title:'请选择用户',
//     defaultButton:true,
//     onOk:(modal, component, button)=> {
//       console.log(modal,111,component.getSelectedValues());
//       state.exhibitionTeamInfo.selectedAllowValues = component.getSelectedValues();
//       // let userScopName = component.getSelectedValues().filter(item => item.remark==='user').map(item=> item.code+'|'+item.name).join(",");
//       let userArray = component.getSelectedValues().filter(item => item.remark==='user');
//       let orgArray = component.getSelectedValues().filter(item => item.remark!=='user');
//       // orgArray = orgArray.filter(item => !state.treeData.some(value => value.id === item.id));
//
//       let orgNameArray = orgArray.map((item)=> getSubstringAfterSecondLastSlash(item));
//       let distinctOrgNameArrays = [...new Set(orgNameArray)];
//
//       let userNameArray = userArray.map(item=> item.name);
//       let distinctUserNameArrays = [...new Set(userNameArray)];
//
//       _this.voInfo.setValue("useScopeName", distinctOrgNameArrays.concat(distinctUserNameArrays).join(","));
//       let org = orgArray.map(item=>item.id+'|'+ item.code+'|'+getSubstringAfterSecondLastSlash(item));
//       let user = userArray.map(item=>item.id+'|'+ item.code+'|'+item.name);
//       let useScope = org.concat(user).join(",");
//       _this.voInfo.setValue("useScope", useScope);
//       modal.close();
//     },
//     onCancel:(a, b)=> {
//     }
//   })
//
// }


const _render = () => {
  return (
      <DetailInfo
          dataFormId="business-AddBusSpecialApproval"
          dataReady={dataReady}
          formReady={formReady}
          params={{id: props.param.id}}
          reading={props.readOnly}
          contextPath={'mid'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  tempSave,
  commit
})
</script>
<style lang='less'>

</style>
