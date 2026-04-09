<template>
  <component :is='_renderCreditReviewInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,MultiTablePicker,Icon} from "@amix/components"

import {cache} from "@amix/tools";

let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading","taskDefKey"])

_this.projManageId  = props.param.projManageId ||  props.projManageId
const state = reactive({
  defaultSelectedRows:[],
  projManageId:[],
  projNo:[],
})

//#region 【合并评估项目】使用多选组件

const multiTablePickerRef=ref({});

//初始化组件选中的数据
const fmtDefaultRows = () => {
  state.defaultSelectedRows=[];
  let projManageIdStr= _this.voInfo.getValue('mergeAssessmentProjectId');
  let projManageIdArr=projManageIdStr?projManageIdStr.split(','):[];

  let projInfoStr= _this.voInfo.getValue('mergeAssessmentProject');//取到的是projNo projName拼成的字符串,多组由逗号隔开
  let projInfoArr=projInfoStr?projInfoStr.split(','):[];

  if(projManageIdArr && projInfoArr && projManageIdArr.length>0 && projManageIdArr.length==projInfoArr.length){
    projManageIdArr.forEach((it,idx)=>{
      state.defaultSelectedRows.push({projManageId:it,projNo:projInfoArr[idx]})
    })
  }
  calcProjInfo();
}

const calcProjInfo = () => {
  state.projManageId=[];
  state.projNo=[];

  state.defaultSelectedRows.forEach(it=>{
    state.projManageId.push(it.projManageId);
    state.projNo.push(it.projNo);
  })

   _this.voInfo.setData({
    mergeAssessmentProjectId: state.projManageId.join(','),
    mergeAssessmentProject:state.projNo.join(',')
  })
}


//单个删除
const removeItem = (projManageId) => {
  state.defaultSelectedRows=state.defaultSelectedRows.filter(it=>it.projManageId!=projManageId);
  nextTick(()=>{
    multiTablePickerRef.value && multiTablePickerRef.value.removeItem && multiTablePickerRef.value.removeItem(state.defaultSelectedRows,projManageId);
  })
  calcProjInfo();
}

//清空
const onClear = () => {
  state.defaultSelectedRows=[];
  calcProjInfo();
}

//点击弹层-确定事件
const onSaveSelected = (rows) => {
  let rowIds=state.defaultSelectedRows.map(it=>it.projManageId);
  if(rows){
    rows.forEach(row=>{
      if(!rowIds.includes(row.projManageId)){
        state.projManageId.push(row.projManageId);
        let projNoName=row.projName ? (row.projNo+" "+row.projName) : row.projNo;
        state.projNo.push(projNoName);

        //用于回写到结果面板上
        state.defaultSelectedRows.push({projManageId:row.projManageId,projNo:projNoName});
      }
    })
    calcProjInfo();
    multiTablePickerRef.value.setSelectedRows(state.defaultSelectedRows);
  }
}

const chooseData = () => {
  if(props.reading){
    return false;
  }
  return true;
}
//#endregion


const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

// 方便hxf测试加的
// const findExposureRemaining = () => {
//   _this.voInfo.invoke('findExposureRemaining',{projManageId:_this.projManageId}).then((res) => {
//     alert(res)
//   })
// }

const formReady = (voInfo) => {
  const user = cache.getUser();
  _this.voInfo = voInfo;
  // _this.voInfo.addButton([{
  //   name: '查看敞口',
  //   type: 'primary',
  //   onClick: findExposureRemaining
  // }]);
  if (["ManageCreditModify2011","ManageCreditModify2022","ManageCreditModify1011","ManageCreditModify1022","ManageCreditModify3011","ManageCreditModify3022"].contains(props.taskDefKey)){
    // _this.voInfo.setItemRequired('isDoApproval', true);// 是否需审查岗审批
    _this.voInfo.setItemRequired('isBreachSystem', true);// 是否突破制度
    if (_this.voInfo.getValue("isBreachSystem") === "Y") {
      _this.voInfo.setItemVisible("breachSystemAssort", true);// 突破制度分类
      _this.voInfo.setItemRequired('breachSystemAssort', true);
    }
    _this.voInfo.setItemRequired('isChain', true);// 是否连锁机构
    _this.voInfo.setItemRequired('operationQualityBusiness', true);// 操作质量（业务）
    _this.voInfo.setItemRequired('operationQualityApproval', true);// 操作质量（审批）
    _this.voInfo.setItemRequired('modelResults', true);// 模型结果
    _this.voInfo.setItemRequired('modelStrategy', true);// 模型策略
    _this.voInfo.setItemOnChange('isBreachSystem', (value) => isbreachSystemAssort(value));

    /*
    if (!props.reading) {
      _this.voInfo.setItemSuffix('mergeAssessmentProject', () => {
        return (
            <DataTablePicker
                dataFormId="credit-pickProj_merge_assessment_project"
                params={{creator:user.id}}
                pageSize={10}
                title = '请选择要合并评估的项目'
                onOk={(e, row) => {
                  row && _this.voInfo.setData({
                    mergeAssessmentProjectId: row.projManageId,
                    mergeAssessmentProject: row.projNo+row.projName,
                  });
                }}
            />
        );
      });
    }
  */

   //初始化 【合并评估项目】的默认选中数据
   fmtDefaultRows();
  //  _this.voInfo.setItemColSpan('mergeAssessmentProject',2);//跨列
  //合并评估项目,使用多选列表组件:MultiTablePicker
   _this.voInfo.setItemTemplate('mergeAssessmentProject',(text,record,index)=>{
    return <div style={{width:'100%'}}>
      <MultiTablePicker ref={multiTablePickerRef}
                        dataFormId="credit-pickProj_merge_assessment_project"
                        params={{creator:user.id}}
                        title = {'请选择要合并评估的项目'}
                        openAdSearch={true}
                        pageSize = {10}
                        contextPath= {'pre'}
                        majorKey = {'projManageId'}
                        majorText = {'projNo'}
                        defaultSelectedRows={state.defaultSelectedRows}
                        readOnly={props.reading}
                        showClearBtn={!props.reading}
                        onClear={onClear}
                        onOk = {onSaveSelected}
                        iconClick={chooseData} >
        {{
          //此处需要拼接 名称和信用码,需要使用 result 插槽,来自定义显示结果
          result:()=>
              <div class='projPickerResult'>
                { state.defaultSelectedRows &&  state.defaultSelectedRows.length>0 ?
                    state.defaultSelectedRows.map((it)=>
                        <div class="seletedItem">
                          <span class="txt">{it['projNo']}</span>
                          {props.reading ?'':<Icon onClick={()=>removeItem(it['projManageId'])} type='Icon-Btn-Delete3' style={{color:'red',fontSize:'22px'}}></Icon>}
                        </div>
                    )
                    :
                    '未选择数据'
                }
              </div>
        }}
      </MultiTablePicker>
    </div>
  })
  }
}

// 是否突破制度=是 突破制度分类 展示该字段且必输
const isbreachSystemAssort = (value) =>{
  if (value === "N"){
    _this.voInfo.setItemVisible("breachSystemAssort", false);
    _this.voInfo.setItemRequired('breachSystemAssort', false);
  }
  if (value === "Y"){
    _this.voInfo.setItemVisible("breachSystemAssort", true);
    _this.voInfo.setItemRequired('breachSystemAssort', true);
  }
}

const tempSaveCreditReviewInfo = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([_this.voInfo.saveWithoutValidate()]).then(r=>{
      _this.voInfo.refresh()
      resovle()
    }).catch(e=>{
      // _this.voInfo.refresh()
      reject(e)
    })
  })
}
const beforeSubmit = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([_this.voInfo.saveData()]).then(r=>{
      _this.voInfo.refresh()
      resovle()
    }).catch(e=>{
      // _this.voInfo.refresh()
      reject(e)
    })
  })
}

const _renderCreditReviewInfo = () => {
  return (
      <DetailInfo
          dataFormId="credit-CopyCreditReviewInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{projManageId  :_this.projManageId }}
          reading={props.reading}
          contextPath = {'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  beforeSubmit,tempSaveCreditReviewInfo
})
</script>
<style lang='less'>
.projPickerResult{
  .seletedItem{
    display: inline-flex;
    align-items: center;
    background-color: #ddd;
    border-radius: 2px;
    padding:4px 8px;
    margin: 0 8px 8px;
  }
}
</style>
