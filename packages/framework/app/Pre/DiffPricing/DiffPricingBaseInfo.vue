 <template>
  <component :is='_renderDiffPricingBaseInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Notify, rest} from "@amix/components"

import RegionModal from './RegionModal.vue';
let _this  = getCurrentInstance().proxy
const props = defineProps(['isShowUseScope','id','readOnly','procId','updateVersion'])

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  let userScopName = _this.voInfo.getValue('useScope')
  if(userScopName){
    state.exhibitionTeamInfo.selectedAllowValues = userScopName.split(',').map(item=>{return {id:  item.split('|')[0],  code:item.split('|')[1],name:item.split('|')[2]}});
  }
  _this.voInfo.setValue('procId',props.procId)
}

const saveDiffPricingBaseInfo = (cb) => {
    return new Promise((resolve, reject) => {
      _this.voInfo.validate(error => {
        if (!error) {
          _this.voInfo.saveData((err, values) => {
            if (err) {
              reject({passed: false, message: '基本信息保存失败'})
            } else {
              // _this.$refresh()
              resolve({passed: true})
              props.updateVersion();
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


const saveDiffPricingName = (cb) => {
    return new Promise((resolve, reject) => {
      if(!_this.voInfo.getValue('pricingName')){
        reject({passed: false, message: '定价名称必填'})
      }
      _this.voInfo.saveWithoutValidate();
      props.updateVersion();
      resolve({passed: true})
    });
}
const state=reactive({
    exhibitionTeamInfo:{
      selectedAllowValues:[],//[{key:'gusu',name:'江苏省苏州市姑苏区'}],
      selectedDisableValues:[]
    },
    usesCopeName:''
  })


const formReady = (voInfo) => {
  _this.voInfo = voInfo
  //
  debugger

  if (!props.isShowUseScope){
    _this.voInfo.setItemVisible('useScope',false);
    _this.voInfo.setItemVisible('useScopeName',false);

    _this.voInfo.setItemRequired('useScope',false);
    _this.voInfo.setItemRequired('useScopeName',false);
  }

  _this.voInfo.setItemSuffix('useScopeName', () => {
      return (
         <Icon disable={props.readOnly} type="Icon-Card-Fold"  onClick={()=>openA1('ALLOW')}/>
      );
    });
}
onMounted(()=>{
    _this.$rest.get('/pre/diffPricing/org/treesAndUser').then(res=>{
      let flatRes = flatData(res);
    let data = generateData(res)
    state.treeData = data;

  })
})
 const flatData = (data) =>{
    let result = []
    data.forEach(item=>{
      let flatItem = {...item};
      delete flatItem.children;
      result.push({...flatItem.value})
      if(item.children&&item.children.length>0){
        result = result.concat(flatData(item.children))
      }
    })
    return result;
  }
   const generateData = (data)=>{
   let newData =  data.map(item=>{
        if(item.children&&item.children.length>0){
          return {
            ...item.value,
            children:generateData(item.children)
          }
        }
          return {
            ...item.value,
          }
      })
      return newData
  }

const openA1 = (type) => {
      _this.$openModal(<RegionModal treeData={state.treeData}selectedValues={state.exhibitionTeamInfo.selectedAllowValues}/>,{
        title:'请选择用户',
        defaultButton:true,
        onOk:(modal, component, button)=> {
          console.log(modal,111,component.getSelectedValues());
          state.exhibitionTeamInfo.selectedAllowValues = component.getSelectedValues();
          // let userScopName = component.getSelectedValues().filter(item => item.remark==='user').map(item=> item.code+'|'+item.name).join(",");
          let userArray = component.getSelectedValues().filter(item => item.remark==='user');
          let orgArray = component.getSelectedValues().filter(item => item.remark!=='user');
          // orgArray = orgArray.filter(item => !state.treeData.some(value => value.id === item.id));

          let orgNameArray = orgArray.map((item)=> getSubstringAfterSecondLastSlash(item));
          let distinctOrgNameArrays = [...new Set(orgNameArray)];

          let userNameArray = userArray.map(item=> item.name);
          let distinctUserNameArrays = [...new Set(userNameArray)];

          _this.voInfo.setValue("useScopeName", distinctOrgNameArrays.concat(distinctUserNameArrays).join(","));
          let org = orgArray.map(item=>item.id+'|'+ item.code+'|'+getSubstringAfterSecondLastSlash(item));
          let user = userArray.map(item=>item.id+'|'+ item.code+'|'+item.name);
          let useScope = org.concat(user).join(",");
          _this.voInfo.setValue("useScope", useScope);
          modal.close();
        },
        onCancel:(a, b)=> {
        }
      })
       
  }

const getSubstringAfterSecondLastSlash = (item) => {
  let str = item.fullName;
  let id = item.id;

  let treeDataIds = state.treeData.map(x => x.id );
  let lastSlashIndex = str.lastIndexOf('/');

  if (treeDataIds.includes(id)){
    if (lastSlashIndex === -1) {
      return str;
    }
    return str.slice(lastSlashIndex + 1);
  }
  let secondLastSlashIndex = str.lastIndexOf('/', lastSlashIndex - 1);

  if (secondLastSlashIndex === -1) {
    return str;
  }

  return str.slice(secondLastSlashIndex + 1);
}
const _renderDiffPricingBaseInfo = () => {
  return (
      <DetailInfo
          dataFormId="diffpricing-DiffPricingDetailInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{id: props.id}}
          saveMessageEnable={false}
          reading={props.readOnly}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveDiffPricingBaseInfo,
  saveDiffPricingName
})
</script>
<style lang='less'>

</style>
