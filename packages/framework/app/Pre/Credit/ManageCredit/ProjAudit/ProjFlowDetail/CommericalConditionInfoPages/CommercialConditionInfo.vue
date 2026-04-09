
<template>
  
  <component :is="_renderLayout"/>
</template>
<script lang="jsx" setup>
import {Fieldset, Button, Modal} from "@amix/components"

import CalculateInfo from './CalculateInfo.vue'
import FundRentPlan from './FundRentPlan.vue'
import ProfitInfo from "./ProfitInfo.vue"
import ReceiptPaymentInfo from "./ReceiptPaymentInfo.vue"
import PaymentInfo from "./PaymentInfo.vue"
import CommissionAmtTypeSingle from "./CommissionAmtTypeSingle.vue"

import { nextTick } from "vue"

const {proxy} = getCurrentInstance()
const _this = proxy
let insThis = {}
const props = defineProps(["param", "reading","getSubRegionComponent","refreshWeightedIncomeIndicators"])
insThis.projManageId  = props.param.projManageId 
insThis.relationType  = props.param.relationType 
insThis.relationId  = props.param.relationId 
insThis.pushProjAmt  = props.param.pushProjAmt 
insThis.pushProjRisk  = props.param.pushProjRisk 
insThis.bizType  = props.param.bizType
const state = reactive({
    readOnly:props.reading,
    leaseTerm:null,
    bizType:props.param.bizType,
})
onUnmounted(()=>{

})
const calInfoWrapper = ref(null)

const calInfoHeight = ref('auto')

const totalPeriodChange = (totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod,rentStartingDate,rentRedemptionMethod)=>{
  insThis.fundList.pushTotalPeriod(totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod,rentStartingDate,rentRedemptionMethod);
}

const putLeaseTerm = (leaseTerm) => {
  state.leaseTerm = leaseTerm;
  insThis.paymentInfo?.leaseTermChange(leaseTerm);
}

const exportQuotation = () => {
  _this.$openLoading()
  _this.$rest.get(`/pre/projCredit/exportQuotation/${insThis.relationType}/${insThis.relationId}`).then((res) => {
    if (res) {
      _this.$rest.download(`/file/opr/downloadFileByFileId/${res}`, 'get' ,{},{},{},'config');
      _this.$closeLoading()
    } else {
      _this.$closeLoading()
      _this.$Message.error('报价方案导出失败！');
    }
  }).catch((e)=>{
    _this.$closeLoading()
    _this.$Message.error(e.message||'报价方案导出失败');
  });
}

const doCal = () => {
  _this.$openLoading('租金测算中')
  props.param.saveBaseInfo(()=>{
    doCalAll();
  },()=>{
    _this.$Message.warn('请先录入并保存项目基本信息！')
    _this.$closeLoading()
  },{flag:true})
}

const doCalAll=()=>{
  // const height = calInfoWrapper.value.offsetHeight;
  // calInfoHeight.value = height + 'px';
  return new Promise((resolve,reject)=>{
    // _this.$openLoading()
    Promise.all(beforeSubmitArray()).then(()=>{
      _this.$rest.get(`/pre/projCredit/calculate/${insThis.relationType}/${insThis.relationId}`).then(async (r) => {
        await insThis.fundList.refresh();
        insThis.receiptPaymentInfo.refresh();
        insThis.profitInfo.refresh();
        insThis.paymentInfo.refresh();
        insThis.calInfo.refresh();
        props.param.refreshBaseInfo&&props.param.refreshBaseInfo();
        props?.refreshWeightedIncomeIndicators&&props?.refreshWeightedIncomeIndicators();
        _this.$closeLoading()
        props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').tempSave&&props.getSubRegionComponent('RiskInfoMainPage').tempSave(false,true).then(
            ()=>{
              props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refreshRiskModelInfo()
            }
        )
        resolve()
        _this.$Message.success('测算成功');
      }).catch((e)=>{
        reject(e)
        insThis.fundList.refresh();
        insThis.receiptPaymentInfo.refresh();
        insThis.profitInfo.refresh();
        insThis.paymentInfo.refresh();
        insThis.calInfo.refresh();
        _this.$closeLoading()
        _this.$Modal.warning({
          title:'测算失败',
          content:e.message,
          onOk:()=>{}
        })
        // _this.$Message.error(e.message||'测算失败');
      });
    }).catch((e)=>{
      //
      // insThis.fundList.refresh();
      // insThis.receiptPaymentInfo.refresh();
      // insThis.profitInfo.refresh();
      // insThis.paymentInfo.refresh();
      // insThis.calInfo.refresh();
      _this.$closeLoading()
      reject(e)
      let msg = '';
      if("校验不通过"==e||'必输项未填写，请检查！'==e?.message){
        msg = '必输项未维护，请先维护后再进行租金测算！'
      }else{
        msg = typeof(e) === 'string' ? e:e?.message
      }
      _this.$Modal.warning({
        title:'测算失败',
        content:msg,
        onOk:()=>{}
      })
      // _this.$Message.error(msg);
    });
  })

}
const doSave = () => {
  new Promise((resovle,reject)=>{
        Promise.all(getSave()).then(r=>{
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}

const getSave = () => {
  let result = [];
  result.push(insThis.calInfo.saveCalculateInfo());
  result.push(insThis.paymentInfo.savePaymentInfo());
  result.push(insThis.fundList.getSave());
  return result;
}

const beforeSubmit = () => {

 return new Promise((resovle,reject)=>{
    Promise.all([
      insThis.calInfo.beforeSubmit(),
      insThis.paymentInfo.beforeSubmit(),
      insThis.fundList.beforeSubmit()
      ]).then(r=>{
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })

  // let result = [];
  // result.push(insThis.calInfo.beforeSubmit());
  // result.push(insThis.paymentInfo.beforeSubmit());
  // result.push(insThis.fundList.beforeSubmit());
  // return result;
}

const beforeSubmitArray = () => {
  let result = [];
  result.push(insThis.calInfo.beforeSubmit());
 
  result.push(insThis.fundList.beforeSubmit());
  result.push(insThis.paymentInfo.beforeSubmit());
  return result;
}

//获取租金测算的变更值
const getCalculateInfo = (projAmt,prePaymentBuckle) => {
  insThis.paymentInfo.addCalRow(projAmt,prePaymentBuckle)
}

const pushBizType = (value) =>{
  state.bizType = value;
  insThis.receiptPaymentInfo?.pushBizType(value)
  insThis.calInfo?.oneTimeInvOnchange(value)
  insThis.paymentInfo?.pushBizType(value)
}

const autoRefreshPayment = (value) => {
  insThis.paymentInfo?.autoRefreshPayment(value)
}

const doImportCal =async (handleType,file,obj)=>{
  if(handleType==='uploading'){
    _this.$openLoading()
  }
  if(handleType=='done'){
    _this.$closeLoading()
    if (file.response.code == '1') {
      _this.$openModal(<CommissionAmtTypeSingle/>, {
        title:"请选择第三方咨询服务费类型",
        params:{bizType:state.bizType,relationType:insThis.relationType},
        defaultButton: true,
        ...props,
        onOk: (modal, component) => {
          _this.$openLoading()
          file.response.relationType = insThis.relationType
          file.response.relationId = insThis.relationId
          file.response.commissionAmtType = component.getData().commissionAmtType
          _this.$rest.post(`/pre/projCredit/calImport2`,file.response).then(async (r) => {
            if (r.code==='2'){
              modal.close();
              _this.$closeLoading()
              await insThis.fundList.refresh();
              insThis.receiptPaymentInfo.refresh();
              insThis.paymentInfo.refresh();
              insThis.profitInfo.refresh();
              insThis.calInfo.refresh();
              props.param.refreshBaseInfo&&props.param.refreshBaseInfo();
              props?.refreshWeightedIncomeIndicators&&props?.refreshWeightedIncomeIndicators();
              _this.$Message.success('测算成功');
              props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').tempSave&&props.getSubRegionComponent('RiskInfoMainPage').tempSave(false,true).then(
                  ()=>{
                    props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refreshRiskModelInfo()
                  }
              )
            } else {
              modal.close();
              Modal.confirm({
                title: '提示',
                width: 800,
                content: <div className="pnlDiv">
                  <table className="tbCalcu" cellSpacing="0" cellPadding="0">
                    <tr className="firstRow">
                      <td colSpan="3">系统测算结果与导入表格不一致，是否继续导入操作？若继续则以系统测算结果为准。</td>
                    </tr>
                    <tr className="secRow">
                      <td>测算指标</td>
                      <td>导入测算结果</td>
                      <td className="last">系统测算结果</td>
                    </tr>
                    {r.diff.map((i, idx) => {
                      return <tr className="childRow">
                        <td>{i.name}</td>
                        <td>{i.pre}</td>
                        <td className="last">{i.after}</td>
                      </tr>
                    })}
                  </table>
                </div>,
                onOk:()=>{
                  _this.$openLoading()
                  _this.$rest.get(`/pre/projCredit/importCalculate/${insThis.relationType}/${insThis.relationId}`).then(async (r) => {
                    await insThis.fundList.refresh();
                    insThis.receiptPaymentInfo.refresh();
                    insThis.paymentInfo.refresh();
                    insThis.profitInfo.refresh();
                    insThis.calInfo.refresh();
                    props.param.refreshBaseInfo&&props.param.refreshBaseInfo()

                    _this.$closeLoading()
                    _this.$Message.success('测算成功');
                    props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').tempSave&&props.getSubRegionComponent('RiskInfoMainPage').tempSave(false,true).then(
                        ()=>{
                          props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refreshRiskModelInfo()
                        }
                    )
                  }).catch((e)=>{
                    insThis.fundList.refresh();
                    insThis.receiptPaymentInfo.refresh();
                    insThis.paymentInfo.refresh();
                    insThis.profitInfo.refresh();
                    insThis.calInfo.refresh();
                    _this.$closeLoading()
                    Modal.warning({
                      title:'测算失败',
                      content:e.message
                    })
                    // _this.$Message.error(e.message||'测算失败');
                  });
                },
                onCancel:async ()=>{
                  await insThis.fundList.refresh();
                  insThis.receiptPaymentInfo.refresh();
                  insThis.paymentInfo.refresh();
                  insThis.profitInfo.refresh();
                  insThis.calInfo.refresh();
                  props.param.refreshBaseInfo&&props.param.refreshBaseInfo()

                }
              })
            }

          }).catch((e)=>{
            insThis.fundList.refresh();
            insThis.receiptPaymentInfo.refresh();
            insThis.paymentInfo.refresh();
            insThis.profitInfo.refresh();
            insThis.calInfo.refresh();
            _this.$closeLoading()
            Modal.warning({
              title:'测算失败',
              content:e.message
            })
          });
        },
        onCancel:async ()=>{
          await insThis.fundList.refresh();
          insThis.receiptPaymentInfo.refresh();
          insThis.paymentInfo.refresh();
          insThis.profitInfo.refresh();
          insThis.calInfo.refresh();
          props.param.refreshBaseInfo&&props.param.refreshBaseInfo()
          _this.$closeLoading()
        },
      })

    } else if (file.response.code == '2') {
      await insThis.fundList.refresh();
      insThis.receiptPaymentInfo.refresh();
      insThis.paymentInfo.refresh();
      insThis.profitInfo.refresh();
      insThis.calInfo.refresh();
      props.param.refreshBaseInfo&&props.param.refreshBaseInfo()

      _this.$Message.success('测算成功');
    } else if (file.response.code == '3') {
      Modal.confirm({
        title:'提示',
        width:800,
        content:<div class="pnlDiv">
          <table class="tbCalcu" cellspacing="0" cellpadding="0">
            <tr class="firstRow">
              <td colspan="3">系统测算结果与导入表格不一致，是否继续导入操作？若继续则以系统测算结果为准。</td>
            </tr>
            <tr class="secRow">
              <td>测算指标</td>
              <td>导入测算结果</td>
              <td class="last">系统测算结果</td>
            </tr>
            {file.response.diff.map((i,idx) => {
              return <tr class="childRow">
                <td>{i.name}</td>
                <td>{i.pre}</td>
                <td class="last">{i.after}</td>
              </tr>
            })}
          </table>
        </div>,
        onOk:()=>{
          _this.$openLoading()
          _this.$rest.get(`/pre/projCredit/importCalculate/${insThis.relationType}/${insThis.relationId}`).then( async (r) => {
            await insThis.fundList.refresh();
            insThis.receiptPaymentInfo.refresh();
            insThis.paymentInfo.refresh();
            insThis.profitInfo.refresh();
            insThis.calInfo.refresh();
            props.param.refreshBaseInfo&&props.param.refreshBaseInfo()

            _this.$closeLoading()
            _this.$Message.success('测算成功');
            props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').tempSave&&props.getSubRegionComponent('RiskInfoMainPage').tempSave(false,true).then(
                ()=>{
                  props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refreshRiskModelInfo()
                }
            )
          }).catch((e)=>{
            insThis.fundList.refresh();
            insThis.receiptPaymentInfo.refresh();
            insThis.paymentInfo.refresh();
            insThis.profitInfo.refresh();
            insThis.calInfo.refresh();
            _this.$closeLoading()
            Modal.warning({
              title:'测算失败',
              content:e.message
            })
            // _this.$Message.error(e.message||'测算失败');
          });
        },
        onCancel:async()=>{
          await insThis.fundList.refresh();
          insThis.receiptPaymentInfo.refresh();
          insThis.paymentInfo.refresh();
          insThis.profitInfo.refresh();
          insThis.calInfo.refresh();
          props.param.refreshBaseInfo&&props.param.refreshBaseInfo()


        }
      })

    }
  }
  if(handleType=='error'){
    insThis.fundList.refresh();
    insThis.receiptPaymentInfo.refresh();
    insThis.paymentInfo.refresh();
    insThis.profitInfo.refresh();
    insThis.calInfo.refresh();
    _this.$closeLoading()
    //判断是否触发了请求
    if(file&&file.error&&file.error.message){
      // _this.$Message.error(file.error.message)
    Modal.warning({
      title:'测算失败',
      content:file.error.message
    })
    }else{
      _this.$Message.error("测算表信息不完整或信息有误，请检查！")
    }
  }
}

const refreshPaymentInfo=(value1,value2)=>{
  insThis.paymentInfo.refreshPaymentInfo(value1,value2);
}
const refreshCalculateInfo = (bizDirectionSmall,bizType) =>{
  insThis.calInfo.refreshInsuranceRate(bizDirectionSmall,bizType)
}
const downloadCalFile = () => {
  const getFileReqDTO ={};
  getFileReqDTO.objectType = 'BIZ_FILE';
  getFileReqDTO.objectId = '0001';
  _this.$rest.post('/file/manager/getFileDTOByObject',getFileReqDTO,undefined,'config').then(res=>{
    if (res.data===null) {
      _this.$Message.error("请先上传租金测算表")
    }else {
      _this.$rest.download(`/common/FileOperateController/downloadFileByFileId/${res.data.fileId}`, 'get', undefined, undefined, undefined, 'config')
    }
  })
}

const changeVatInvoiceCopyAmt=()=>{
  insThis.paymentInfo.changeVatInvoiceCopyAmt();
}
const _renderLayout = () => {
  return (
      <div>
        {state.readOnly?'':
        <div style={{display:'flex',alignItems:'center',background:'#FFFFFF', width:'100%',paddingBottom:'10px',position:'sticky',top:'0px',zIndex:4}}>
        {/* <Button type={'primary'} onClick={doSave} style={{margin:'10px 0 0 10px'}}>暂存</Button> */}
        <Button type={'primary'} onClick={doCal} style={{margin:'10px 0 0 10px'}}>租金测算</Button>
        <Button type={'secondary'} onClick={downloadCalFile} style={{margin:'10px 0 0 10px'}}>下载导入模板</Button>
        <div style={{height:'100%',margin:'10px 0px 0px 10px'}}>
        <Upload
            name='导入Excel'
            action={`/pre/projCredit/calImport/${props.param.relationType}/${props.param.relationId}/${props.param.projManageId}`}
            onChange={doImportCal}
            contextPath={'pre'}
            customDocumentSuffix={['.xlsm']}
        />
        </div>
        <Button type={'secondary'} onClick={exportQuotation} style={{margin:'10px 0 0 10px'}}>生成报价方案</Button>
        </div>
      }
        <Fieldset legend={'测算信息'} >
          {/* <div style={{height: calInfoHeight.value}} ref={calInfoWrapper}> */}
            <CalculateInfo 
            ref={instance => insThis.calInfo = instance}
            reading={state.readOnly}
            refreshPaymentInfo={refreshPaymentInfo}
            param = {{
              ...props.param,
              projManageId : props.param.projManageId,
              relationType:props.param.relationType,
              relationId:props.param.relationId,
              pushProjAmt:props.param.pushProjAmt,
              getCalculateInfo:getCalculateInfo,
              bizType:props.param.bizType,
              totalPeriodChange:totalPeriodChange,
              putLeaseTerm:putLeaseTerm }} />
          {/* </div> */}
        </Fieldset>
        <Fieldset legend={'投放信息'} >
          <PaymentInfo
            reading={state.readOnly} 
            ref={instance => insThis.paymentInfo = instance}
            param = {{
              ...props.param,
              projManageId : props.param.projManageId,
              relationType:props.param.relationType,
              relationId:props.param.relationId,
              bizType:props.param.bizType }}/>
        </Fieldset>
        <Fieldset legend={'收付信息'} >
          <ReceiptPaymentInfo 
          ref={instance => insThis.receiptPaymentInfo = instance}
          reading={state.readOnly}
          param = {{
            ...props.param,
              projManageId : props.param.projManageId,
              relationType:props.param.relationType,
              bizType:props.param.bizType,
              relationId:props.param.relationId,
              pushProjAmt:props.param.pushProjAmt }}/>
        </Fieldset> 
        <Fieldset legend={'租金计划'} >
          <FundRentPlan
            reading={state.readOnly}
            ref={instance => insThis.fundList = instance}
            param = {{
              ...props.param,
              projManageId : props.param.projManageId,
              relationType:props.param.relationType,
              relationId:props.param.relationId,
              pushProjAmt:props.param.pushProjAmt }} />
        </Fieldset>
        <Fieldset legend={'收益指标'} >
          <ProfitInfo 
          reading={state.readOnly}
          ref={instance => insThis.profitInfo = instance}
          param = {{
            ...props.param,
              projManageId : props.param.projManageId,
              pushProjRisk:props.param.pushProjRisk,
              relationType:props.param.relationType,
              relationId:props.param.relationId }} />
        </Fieldset>

      </div>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getSave,
  beforeSubmit,
  pushBizType,
  doCal,
  refreshCalculateInfo,
  changeVatInvoiceCopyAmt,
  autoRefreshPayment,
})
</script>
<style lang="less">
.tbCalcu{
  width: 100%;
  border:1px solid #ccc;
  td{
    color:#000;
    border-right: 1px solid #ccc;
    border-bottom: 1px solid #ccc;
  }
  td.last{
    border-right: none !important;
  }
  .firstRow td{
    font-weight: bold;
  }
}
</style>
