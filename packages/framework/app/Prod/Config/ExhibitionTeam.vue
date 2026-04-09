<template>
    <component :is='_renderBrand'></component>
</template>
  
<script lang="jsx" setup>

import { DataTable, Fieldset, RadioBox } from '@amix/components';
import { onMounted, reactive } from 'vue';
import RegionModal from './RegionModal.vue';
  
  let _this  = getCurrentInstance().proxy
  const props = defineProps({
    id:{ 
        type:String,
        default:''
    },
    readOnly:Boolean
  })
  
  const state=reactive({
    exhibitionTeamInfo:{
      selectedAllowValues:[],//[{key:'gusu',name:'江苏省苏州市姑苏区'}],
      selectedDisableValues:[]
    }
  })
  onMounted(()=>{
    _this.$rest.get('/product/org/trees').then(res=>{
      let flatRes = flatData(res);
      state.flatRes = flatRes;
    let data = generateData(res)
    state.treeData = data;
    _this.$rest.get(`/product/bizTeam/selected/${props.id}`).then(selected=>{
      if(selected&&selected.length>0){
        if(selected[0].accessType==='ALLOW'){
          state.exhibitionTeamInfo.a1='A'
          state.exhibitionTeamInfo.selectedAllowValues = selected.map(item=>{return {code:item.organizationId,name:(flatRes.find(i=>i.code===flatRes.find(i=>i.code===item.organizationId)['parentLevelCode'])?flatRes.find(i=>i.code===flatRes.find(i=>i.code===item.organizationId)['parentLevelCode'])['name']:'') + flatRes.find(i=>i.code===item.organizationId)['name']}});
        }else{
          state.exhibitionTeamInfo.a1='B'
          state.exhibitionTeamInfo.selectedDisableValues = selected.map(item=>{return {code:item.organizationId,name:(flatRes.find(i=>i.code===flatRes.find(i=>i.code===item.organizationId)['parentLevelCode'])?flatRes.find(i=>i.code===flatRes.find(i=>i.code===item.organizationId)['parentLevelCode'])['name']:'') + flatRes.find(i=>i.code===item.organizationId)['name']}});
        }
      }
      
    })
  })
})
  const generateData = (data)=>{
   let newData = []
   if(data) {
    newData = data.map(item=>{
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
   }
   return newData
  }
  const flatData = (data) =>{
    let result = []
    if (data) {
      data.forEach(item=>{
        let flatItem = {...item};
        delete flatItem.children;
        result.push({...flatItem.value})
        if(item.children&&item.children.length>0){
          result = result.concat(flatData(item.children))
        }
      })
    }
    return result;
  }
  const valueChange = (e,type) => {
    state.exhibitionTeamInfo[type] = e
    if(e === 'A'){
      state.exhibitionTeamInfo.selectedDisableValues = []
    }else if(e === 'B'){
      state.exhibitionTeamInfo.selectedAllowValues = []
    }
  }
  const tempSave = ()=>{
    let data = []
    if(state.exhibitionTeamInfo.a1==='A'){
      data = state.exhibitionTeamInfo.selectedAllowValues.map(item=>{
        return {organizationId:item.code,accessType:'ALLOW',productId:props.id}
      })
    }
    if(state.exhibitionTeamInfo.a1==='B'){
      data = state.exhibitionTeamInfo.selectedDisableValues.map(item=>{
        return {organizationId:item.code,accessType:'FORBID',productId:props.id}
      })
    }
     return _this.$rest.post(`/product/bizTeam/save/${props.id}`,data)
  }
  const openA1 = (type) => {
    if(type === 'ALLOW'){
      _this.$openModal(<RegionModal treeData={state.treeData}selectedValues={state.exhibitionTeamInfo.selectedAllowValues}/>,{
        title:'请选择团队',
        defaultButton:true,
        onOk:(modal, component, button)=> {
          console.log(modal,111,component.getSelectedValues());
          state.exhibitionTeamInfo.selectedAllowValues = component.getSelectedValues().map(item=> {return {code:item.code,name:(state.flatRes.find(i=>i.code===state.flatRes.find(i=>i.code===item.code)['parentLevelCode'])?state.flatRes.find(i=>i.code===state.flatRes.find(i=>i.code===item.code)['parentLevelCode'])['name']:'') + state.flatRes.find(i=>i.code===item.code)['name']}});
          modal.close();
        },
        onCancel:(a, b)=> {
        }
      })
    }else if(type==='DISABLE'){
      _this.$openModal(<RegionModal treeData={state.treeData} selectedValues={state.exhibitionTeamInfo.selectedDisableValues}/>,{
        title:'请选择团队',
        defaultButton:true,
        onOk:(modal, component, button)=> {
          console.log(modal,111,component.getSelectedValues());
          state.exhibitionTeamInfo.selectedDisableValues = component.getSelectedValues().map(item=>{return {code:item.code,name:(state.flatRes.find(i=>i.code===state.flatRes.find(i=>i.code===item.code)['parentLevelCode'])?state.flatRes.find(i=>i.code===state.flatRes.find(i=>i.code===item.code)['parentLevelCode'])['name']:'') + state.flatRes.find(i=>i.code===item.code)['name']}});
          modal.close();
        },
        onCancel:(a, b)=> {
            // 处理取消按钮的点击事件
        }
      })
    }
   
  }

  const deleteSelect = (key,type) => {
    if(type==='ALLOW'){
      state.exhibitionTeamInfo.selectedAllowValues = state.exhibitionTeamInfo.selectedAllowValues.filter(item => item.code !== key);
    }else if(type === 'DISABLE'){
      state.exhibitionTeamInfo.selectedDisableValues = state.exhibitionTeamInfo.selectedDisableValues.filter(item => item.code !== key);
    }
  }
  const radioOpt =[{code:'A',name:'配置准入'},{code:'B',name:'配置禁用'}]
  const _renderBrand = () => {
    return (
       <Fieldset legend="展业团队">
          <div style={{marginLeft:'12px',marginTop:'12px'}}>
            <RadioBox disabled={props.readOnly} options={radioOpt}  value={state.exhibitionTeamInfo.a1} onChange={(e)=>valueChange(e,'a1')}/>
            <div className="product-productTenantOrCredit-title" style={{display:state.exhibitionTeamInfo.a1 === 'A' ? '' : 'none'}}>
                准入团队
                <div style={{width:'100%',height:'120px'}}>
                        <div style={{display:'flex',flexWrap:'wrap'}}>
                          {
                            state.exhibitionTeamInfo.selectedAllowValues.map((item,index)=>{
                              return <div className="product-productTenantOrCredit-tag" key={item.code}>{item.name}  <Icon disable={props.readOnly} onClick={()=>deleteSelect(item.code,'ALLOW')} style={{fontSize:'16px'}} type="Icon-Form-Add-Delete-Nomal"/></div>
                            })
                          }
                          <Icon disable={props.readOnly} type="Icon-Card-Fold" style={{width:'60px',fontSize:"20px",paddingLeft:'18px',marginTop: state.exhibitionTeamInfo.selectedAllowValues?.length===0?"14px":"0px"}} onClick={()=>openA1('ALLOW')}/>
                        </div>
                      </div>
            </div>
            <div className="product-productTenantOrCredit-title" style={{display:state.exhibitionTeamInfo.a1 === 'B' ? '' : 'none'}}>
                禁用团队
                <div style={{width:'100%',height:'120px'}}>
                    <div style={{display:'flex',flexWrap:'wrap'}}>
                      {
                        state.exhibitionTeamInfo.selectedDisableValues.map((item,index)=>{
                          return <div className="product-productTenantOrCredit-tag" key={item.code}>{item.name}  <Icon disable={props.readOnly} onClick={()=>deleteSelect(item.code,'DISABLE')} style={{fontSize:'16px'}} type="Icon-Form-Add-Delete-Nomal"/></div>
                        })
                      }
                      <Icon disable={props.readOnly} type="Icon-Card-Fold" style={{width:'60px',fontSize:"20px",paddingLeft:'18px',marginTop: state.exhibitionTeamInfo.selectedDisableValues?.length===0?"14px":"0px"}} onClick={()=>openA1('DISABLE')}/>
                    </div>
                  </div>
                </div>
            </div>
       </Fieldset>
    )
  }
  defineExpose({
    // 暴露方法供父组件调用
    tempSave
   
  })
  </script>
  <style lang='less'>
  @import url('./style/index.less');
  </style>
  