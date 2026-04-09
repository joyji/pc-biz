<template>
  <component :is='_renderCreditReviewInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,MultiTablePicker,Icon} from "@amix/components"

import {cache} from "@amix/tools";
import {onUnmounted} from "vue";

// let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading","taskDefKey"])
let insThis = {}
insThis.projManageId  = props.param.projManageId ||  props.projManageId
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
  let projManageIdStr=insThis.voInfo.getValue('mergeAssessmentProjectId');
  let projManageIdArr=projManageIdStr?projManageIdStr.split(','):[];

  let projInfoStr=insThis.voInfo.getValue('mergeAssessmentProject');//取到的是projNo projName拼成的字符串,多组由逗号隔开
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

  insThis.voInfo.setData({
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


onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
}

// 方便hxf测试加的
// const findExposureRemaining = () => {
//   insThis.voInfo.invoke('findExposureRemaining',{projManageId:insThis.projManageId}).then((res) => {
//     alert(res)
//   })
// }

const formReady = (voInfo) => {
  const user = cache.getUser();
  insThis.voInfo = voInfo;
  // insThis.voInfo.addButton([{
  //   name: '查看敞口',
  //   type: 'primary',
  //   onClick: findExposureRemaining
  // }]);
  if (["manageCreditFlow1011","manageCreditFlow1022","manageCreditFlow2011","manageCreditFlow2022","manageCreditFlow3011","manageCreditFlow3022"].contains(props.taskDefKey)){
    // insThis.voInfo.setItemRequired('isDoApproval', true);// 是否需审查岗审批
    insThis.voInfo.setItemRequired('isBreachSystem', true);// 是否突破制度
    if (insThis.voInfo.getValue("isBreachSystem") === "Y") {
      insThis.voInfo.setItemVisible("breachSystemAssort", true);// 突破制度分类
      insThis.voInfo.setItemRequired('breachSystemAssort', true);
    }
    insThis.voInfo.setItemRequired('isChain', true);// 是否连锁机构
    insThis.voInfo.setItemRequired('operationQualityBusiness', true);// 操作质量（业务）
    insThis.voInfo.setItemRequired('operationQualityApproval', true);// 操作质量（审批）
    insThis.voInfo.setItemRequired('modelResults', true);// 模型结果
    insThis.voInfo.setItemRequired('modelStrategy', true);// 模型策略
    insThis.voInfo.setItemOnChange('isBreachSystem', (value) => isbreachSystemAssort(value));

    /*
    if (!props.reading) {
      insThis.voInfo.setItemSuffix('mergeAssessmentProject', () => {
        return (
            <DataTablePicker
                dataFormId="credit-pickProj_merge_assessment_project"
                params={{creator:user.id}}
                pageSize={10}
                title = '请选择要合并评估的项目'
                onOk={(e, row) => {
                  row && insThis.voInfo.setData({
                    mergeAssessmentProjectId: row.projManageId,
                    mergeAssessmentProject: row.projNo+row.projName,
                  });
                }}
            />
        );
      });
    }*/

  //初始化 【合并评估项目】的默认选中数据
  fmtDefaultRows();
  // insThis.voInfo.setItemColSpan('mergeAssessmentProject',2);//跨列
  //合并评估项目,使用多选列表组件:MultiTablePicker
  insThis.voInfo.setItemTemplate('mergeAssessmentProject',(text,record,index)=>{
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
    insThis.voInfo.setItemVisible("breachSystemAssort", false);
    insThis.voInfo.setItemRequired('breachSystemAssort', false);
  }
  if (value === "Y"){
    insThis.voInfo.setItemVisible("breachSystemAssort", true);
    insThis.voInfo.setItemRequired('breachSystemAssort', true);
  }
}

const tempSaveCreditReviewInfo = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveWithoutValidate()]).then(r=>{
      insThis.voInfo.refresh()
      resovle()
    }).catch(e=>{
      // insThis.voInfo.refresh()
      reject(e)
    })
  })
}
const beforeSubmit = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveData()]).then(r=>{
      insThis.voInfo.refresh()
      resovle()
    }).catch(e=>{
      // insThis.voInfo.refresh()
      reject(e)
    })
  })
}

const _renderCreditReviewInfo = () => {
  return (
      <DetailInfo
          dataFormId="credit-CreditReviewInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{projManageId  :insThis.projManageId,
            taskDefKey:props.param?.workflowTask?.taskDefKey
          }}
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
