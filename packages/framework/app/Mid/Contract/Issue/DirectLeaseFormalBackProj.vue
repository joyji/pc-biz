<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import {Currency, DetailInfo,Integer} from "@amix/components";
import {openDetector} from '@/pages/detectprocessor'
import numeral from 'numeral'
import {nextTick, onUnmounted, watch} from "vue";
import DirectLeaseFormalSearch from './DirectLeaseFormalSearch'
import {resolveInnerComponent} from "@amix/components/utils/resolveComponent";
const props = defineProps(["param"]);
let _this = getCurrentInstance().proxy;
let insThis = {}
const state = reactive({
  id: props.param.projNo,
  projManageId: props.param.projManageId,
  custId: null,
  custName: null,
  bomId: null,
  // 项目信息
  selectLeaseProj: null,
  selectedRowKeys:[],
  dataSource:[],
  filters:[],
  selectedDataSource:[],
  summarizes:[],
  loading:false,
});
const formReady = (voinfo) =>{
  insThis.voinfo = voinfo;
}
onMounted(()=>{
  queryUnselect()
})

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const directLeaseFormalBackProjListFormReady = (volist) => {
  insThis.directLeaseFormalBackProjList = volist;
  insThis.directLeaseFormalBackProjList.addValidate('checkIssueContractAmt',(text,record)=>{
    return new Promise((resolve, reject) => {
      if(text<=0){
        resolve({
          passed: false,
          message: '本次出具合同金额需大于0'
        })
        return;
      }
      if (record.projAvailableAmt-record.issueContractAmt<=0) {
        resolve({
          passed: false,
          message: '项目剩余待出具金额需大于0'
        })
      }
      resolve({
        passed:true
      })
    })
  })
};



const directLeaseFormalBackProjListDataReady = (dlist) => {
  insThis.volist = dlist;
};

const directLeaseFormalBackProjListChange = (record,code)=>{
  if(code==='issueContractAmt'){
    if(record.projAvailableAmt-record.issueContractAmt>=0){



      insThis.directLeaseFormalBackProjList.setDataRow(
          {
            remainingIssueContractAmt:record.projAvailableAmt-record.issueContractAmt
          },
          record.custId
      );
    }

  }

}

const openContractIssuanceProcess = (callback) => {
  return new Promise((resolve,reject)=>{

    //本次出具合同金额是否大于项目可用金额
    if(insThis.directLeaseFormalBackProjList.getSelectedRows().find(i=>i.issueContractAmt>i.projAvailableAmt)){
      _this.$Message.error('本次出具合同金额不能大于项目可用金额，请修改')
      return ;
    }
    //本次出具合同金额是否大于租赁物总价
    let count = state.selectedDataSource.reduce((a,b)=>a+b.totalPrice,0).toFixed(2)
  
    if(insThis.directLeaseFormalBackProjList.getSelectedRows().find(i=>i.issueContractAmt>count)){
      _this.$Message.error('本次出具合同金额不允许大于租赁物总价，请修改。')
      return ;

    }

    const applyParams= {
      projInfoRequest: insThis.directLeaseFormalBackProjList.getData().find(i=>i.custId===state.selectLeaseProj['custId']),
      equipInfoRequests: state.selectedDataSource,
    }
    const cb = (breakId) => {
      if( insThis.directLeaseFormalBackProjList.getSelectedRows().length==0){
        _this.$Message.error('请选择一位供应商！')
        return;
      }
      applyParams.projInfoRequest.issueContractAmt=applyParams.projInfoRequest.issueContractAmt.toFixed(2);
      applyParams.projInfoRequest.remainingIssueContractAmt= applyParams.projInfoRequest.remainingIssueContractAmt.toFixed(2);
      applyParams.breakId=breakId;
       
      _this.$openLoading('合同出具中...', 2000,{maxHeight:'unset'})
      _this.$rest
          .post("/contractIssue/contractIssueHandle", applyParams,undefined,"mid")
          .then((res) => {
            _this.$closeLoading()
            const data = res.data;
            const record = {
              taskId: data.taskId,
              contractApplyId: data.applyId,
              projManageId: data.projManageId,
              contractId: data.applyId,
              taskDefKey: 'ContractIssueFlow_01'
            };
            callback&&callback()
            resolve(res)
            _this.$closeLoading()
            _this.$flexTabs.open("合同出具审批流","Mid/Contract/Issue/ContractIssueApplyProcessor",{
              record,
            });
          })
          .catch((error) => {
            _this.$closeLoading()
            // 处理异常
            console.error(error)
            _this.$Message.error(error.message)
            reject(error)
          });
    }

    const detectorFunc = ()=>{
      let _params = {
        code: 'StartContractIssueApply',
        params: {
          projManageId: applyParams?.projInfoRequest?.projManageId,
          supId:applyParams?.projInfoRequest?.custId,
          supplierId: applyParams?.projInfoRequest?.custNo,
          supplierName: applyParams?.projInfoRequest?.custName,
          issueContractAmt: applyParams?.projInfoRequest?.issueContractAmt,
        },
        customEvent: []
      }
      let detectorModal = openDetector(_params, (breakId) => {
        detectorModal.close();
        cb(breakId);
      })
    }
    //本次出具项目金额是否等于供应商维度的总项目金额
    if(insThis.directLeaseFormalBackProjList.getSelectedRows().find(i=>i.projAmt!==i.issueContractAmt)){
      _this.$Modal.confirm({
        title:'提示',
        content:'每单合同的留购价与项目审批时相同，会造成合同IRR变动，请注意！！！ ',
        onOk: () => {
          checkAllSelect(detectorFunc)
        }

      })
    }else{
      detectorFunc()
    }
  })
};
//以供应商为维度，判断该供应商下出具合同时，是否该租赁物为全部选择
const checkAllSelect = (cb)=>{
  if (state.dataSource.length != state.selectedDataSource.length) {
    _this.$Modal.confirm({
      title: '分包确认',
      content: '请确认与该供应商合作是否分为多个项目 ？',
      onOk: () => {
        cb()
      }
    })
  } else {
    cb()
  }
}

const selectOneRow = (key, rows) => {
  
  if (rows[0]) {
    state.selectLeaseProj = rows[0];
    queryUnselect(rows[0].custId)
    state.custId = rows[0].custId
    state.custName = rows[0].custName;
    state.bomId = rows[0].bomId;
  } else {
    insThis.directLeaseFormalBackProjList.setDataRow(
          {
            issueContractAmt: 0,
            remainingIssueContractAmt:
                state.selectLeaseProj["projAvailableAmt"],
          },
          state.selectLeaseProj["custId"]
      );
    state.selectLeaseProj = undefined;
    queryUnselect(undefined)
    state.custId = undefined
    state.custName = undefined;
    state.bomId = undefined;
  }
};
const getDecimalDigits = (value) => {
  const newValue = value || 2
  let result = ''
  for (let i = 0; i < newValue; i++) {
    result = result + '0'
  }
  return result
}
const queryUnselect = (custId,searchParam={})=>{
  state.loading = true
  _this.$rest.post(`/dataform/data/list/contractissue-DirectEquipmentLeaseList/custId=${custId === undefined ? "0" :custId}/1=1/0-0`,{...searchParam}).then(r=>{
    state.loading = false
    let columns = r.meta.elements.filter(i=>i.elementUIHint.visible).map(element=>{
      let customRender = ({text,record,index,column})=>{
        return text||'--'
      }
      if(element.elementUIHint.editStyle==='Select'){
        let dict = r.dict[r.dictMapping[element.code]]
        customRender = ({text,record,index,column})=>{
          return text?dict.find(i=>i.code==text)['name']:'--'
        }
      }
      if(element.elementUIHint.editStyle==='Currency'){
        let roDecimalDigits = 2
        let roMultiplier = 1
        customRender = ({text,record,index,column})=>{
          return (text === null || text === ''|| text === undefined) ? '--' : numeral(text / roMultiplier).format('0,0.' + getDecimalDigits(roDecimalDigits))
        }
      }
      return {title:element.name,dataIndex:element.code,width:"auto",ellipsis:true,customRender:customRender}
    })
    let unSelectColumns =[...columns]
    let selectColumns = [...columns] 

    unSelectColumns.unshift({
      title:'#',
      width:50,
      fixed:'left',
      customRender:({text,record,index,column})=>{
        return <div style={{width:'30px'}}>{state.dataSource.findIndex(i=>i.equipmentId===record.equipmentId)+1}</div>
      }
    })
    selectColumns.unshift({
      title:'#',
      width:50,
      fixed:'left',
      customRender:({text,record,index,column})=>{
        return <div style={{width:'30px'}}>{state.selectedDataSource.findIndex(i=>i.equipmentId===record.equipmentId)+1}</div>
      }
    }) 
    
    state.unSelectColumns = unSelectColumns
    state.selectColumns= selectColumns
    state.dataSource = r.body.dataList
    state.summarizes = r.body.summarizes
    state.filters = r.meta.filters
    if(custId){
      selectEquipment(r.body.dataList.map(i=>i.equipmentId),r.body.dataList)
    }
  }).catch(e=>{
    state.loading = false
  })
}
const selectEquipment= (selectedRowKeys,rows)=>{
  state.selectedRowKeys = selectedRowKeys;
  nextTick(()=>{
    state.selectedDataSource= rows.sort((a,b) => b.unitPrice - a.unitPrice)

  if (rows.length > 0) {
    if (rows.length < state.dataSource.length) {
      //部分选择
      let issueContractAmt = 0;
      let selectIssueContractAmt = rows.reduce((a, b) => {
        return a + (parseFloat(b.totalPrice) || 0);
      }, 0).toFixed(2);
      let totalIssueContractAmt = state.dataSource.reduce((a, b) => {
        return a + (parseFloat(b.totalPrice) || 0);
      }, 0).toFixed(2);
      issueContractAmt = parseFloat((selectIssueContractAmt / totalIssueContractAmt * state.selectLeaseProj.projAvailableAmt).toFixed(2))
      insThis.directLeaseFormalBackProjList.setDataRow(
          {
            issueContractAmt: issueContractAmt,
            remainingIssueContractAmt:
                state.selectLeaseProj["projAvailableAmt"] - issueContractAmt,
          },
          state.selectLeaseProj["custId"]
      );
      insThis.directLeaseFormalBackProjList.setCellEdit(state.selectLeaseProj["custId"], 'issueContractAmt')
    }
    if (rows.length == state.dataSource.length) {
      //全部选择
      let issueContractAmt = state.selectLeaseProj["projAvailableAmt"]
      insThis.directLeaseFormalBackProjList.setDataRow(
          {
            issueContractAmt: issueContractAmt,
            remainingIssueContractAmt: 0.00,
          },
          state.selectLeaseProj["custId"]
      );
      insThis.directLeaseFormalBackProjList.setCellReadOnly(state.selectLeaseProj["custId"], 'issueContractAmt')

    }


  }else{
    insThis.directLeaseFormalBackProjList.setDataRow(
          {
            issueContractAmt: 0,
            remainingIssueContractAmt:
                state.selectLeaseProj["projAvailableAmt"],
          },
          state.selectLeaseProj["custId"]
      );
  }
  })
}
const selectRow = (record)=>{
  const selectedRowKeys = [...state.selectedRowKeys];
  if(selectedRowKeys.includes(record.equipmentId)){
    selectedRowKeys.splice(selectedRowKeys.indexOf(record.equipmentId),1)
  }else{
    selectedRowKeys.push(record.equipmentId)
  }
  selectEquipment(selectedRowKeys,state.dataSource.filter(i=>selectedRowKeys.includes(i.equipmentId)))
}
const doSearch =(params)=>{
  let searchParams = {...params};
  if(Object.keys(searchParams)){
    Object.keys(searchParams).map(searchParam=>{
      if(!searchParams[searchParam]){
        delete searchParams[searchParam]
      }else{
        searchParams[searchParam] = {value:searchParams[searchParam],__opt:'Contain'}
      }
    })
  }
  queryUnselect(state.custId,searchParams)
}
defineExpose({
  openContractIssuanceProcess,
})
const _renderTable = (props, context) =>{
  return (
      <table>
        {context.slots.default()}
        {state.dataSource.length > 0 && state.summarizes ? <tfoot className="summary-footer-new">
        <tr>
          <td rowSpan={1} colSpan={1} className="header" style={{textAlign: 'center',}}>{"合计"}</td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header">
            <Integer value={state.summarizes.quantity} reading/>
          </td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={state.summarizes.totalPrice} decimalDigits={2} reading/>
          </td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
        </tr>
        </tfoot> : null}
      </table>
  );
}
const _renderTable2 = (props, context) => {
  let quantity = 0;
  let totalPrice = 0
  if (state.selectedDataSource.length > 0) {
    state.selectedDataSource.map(i => {
      quantity = quantity + i.quantity;
      totalPrice = totalPrice + i.totalPrice
    })
  }
  return (
      <table>
        {context.slots.default()}
        {state.selectedDataSource.length ? <tfoot className="summary-footer-new">
        <tr>
          <td rowSpan={1} colSpan={1} className="header" style={{textAlign: 'center',}}>{"合计"}</td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header">
            <Integer value={quantity} reading/>
          </td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header">
            <Currency value={totalPrice} decimalDigits={2} reading/>
          </td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
          <td rowSpan={1} colSpan={1} className="header"></td>
        </tr>
        </tfoot> : null}
      </table>
  );
}
const render = () => {
  return (
      <div>
        <div>
          <Fieldset legend="项目信息">
            <DetailInfo
                dataFormId="contractissue-DirectProjInfoDetail"
                noCard={true}
                majorKey={"projManageId"}
                contextPath="mid"
                formReady={formReady}
                params={{
                  projManageId: state.projManageId === undefined ? "0" : state.projManageId,
                }}

                reading={true}
            />
            <DataTable
                dataFormId="contractissue-DirectLeaseFormalBackProjList"
                formReady={directLeaseFormalBackProjListFormReady}
                dataReady={directLeaseFormalBackProjListDataReady}
                noCard={true}
                contextPath="mid"
                majorKey={"custId"}
                showPagination={false}
                params={{
                  projManageId: state.projManageId === undefined ? "0" : state.projManageId,
                  projNo: state.id === undefined ? "0" : state.id,
                }}
                disableAutoScroll={true}
                canSelect={true}
                onSelectRow={selectOneRow}
                onChange={directLeaseFormalBackProjListChange}
            />
          </Fieldset>
        </div>
        <div>
          <Fieldset legend={`租赁物（待选）—— ${state.custName || "未选择供应商"}`}>
            <DirectLeaseFormalSearch filters={state.filters} doSearch={doSearch}/>
            <Table
            columns={state.unSelectColumns}
            dataSource={state.dataSource}
            customRow={(record)=>{
              return {
                onClick:()=>selectRow(record)
              }
            }}
            rowKey={'equipmentId'}
            loading={state.loading}

            scroll={{x:true}}
            rowSelection={{
              type:'checkbox',
              onChange:selectEquipment,
              selectedRowKeys:state.selectedRowKeys
            }}
            pagination={false}
            bordered={true}
            components={{            table: _renderTable}}
            ></Table>
          </Fieldset>
        </div>
        <div>
          <Fieldset legend={`租赁物（已选）—— ${state.custName || "未选择供应商"}`}>
            <Table
            columns={state.selectColumns}
            dataSource={state.selectedDataSource}
            scroll={{x:true}}
            rowKey={'equipmentId'}
            bordered={true}
            components={{            table: _renderTable2}}
            pagination={{
                  showSizeChanger: true,
                  showQuickJumper: true,
                  defaultCurrent: 1,
                  // onShowSizeChange:this._pageSizeChange
                  showTotal: props.showTotal
                    ? (total, range) => `共${total}项`
                    : undefined,
                }
          }
            ></Table>

          </Fieldset>
        </div>
      </div>
  );
};
</script>
<style lang="less">
.ro-directlease-search-container{
  display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    align-items: center;
    background: #F7F8FA;
    border-radius: 2px;
    margin-top: 10px;
    padding:14px 20px 12px;
}
</style>
