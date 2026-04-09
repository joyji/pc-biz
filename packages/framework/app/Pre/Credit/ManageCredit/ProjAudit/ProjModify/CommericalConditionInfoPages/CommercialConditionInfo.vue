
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

const props = defineProps(["param", "reading","getSubRegionComponent","refreshWeightedIncomeIndicators"])
_this.projManageId  = props.param.projManageId
_this.relationType  = props.param.relationType
_this.relationId  = props.param.relationId
_this.pushProjAmt  = props.param.pushProjAmt
_this.pushProjRisk  = props.param.pushProjRisk
_this.bizType  = props.param.bizType
const state = reactive({
    readOnly:props.reading,
    leaseTerm:null,
    bizType:props.param.bizType
})

const formReady = (voInfo) => {

}
const totalPeriodChange = (totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod,rentStartingDate,rentRedemptionMethod)=>{
  _this.fundList.pushTotalPeriod(totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod,rentStartingDate,rentRedemptionMethod);
}

const putLeaseTerm = (leaseTerm) => {
  state.leaseTerm = leaseTerm;
  _this.paymentInfo?.leaseTermChange(leaseTerm);
}

const autoRefreshPayment = (value) => {
  _this.paymentInfo?.autoCopyPaymentRefresh(value)
}

const exportQuotation = () => {
  _this.$openLoading()
  _this.$rest.get(`/pre/projCredit/copyExportQuotation/${_this.relationType}/${_this.relationId}`).then((res) => {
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
  })
}

const doCalAll =async () => {
  let allPromise = [
    _this.calInfo.beforeSubmit(),
    _this.paymentInfo.beforeSubmit(),
    _this.fundList.beforeSubmit()
  ];

   return new Promise((resovle,reject)=>{
    Promise.all(allPromise).then(r=>{
      //在allPromise全部执行完成之后，走以下租金测算逻辑
      _this.$rest.get(`/pre/projCredit/copyCalculate/${_this.relationType}/${_this.relationId}`).then(async (r) => {
      await _this.fundList.refresh();
      _this.profitInfo.refresh();
      _this.receiptPaymentInfo.refresh();
      _this.paymentInfo.refresh();
      // _this.calInfo.refresh();
      _this.calInfo.refresh();
      props.param.refreshBaseInfo&&props.param.refreshBaseInfo();
      props?.refreshWeightedIncomeIndicators&&props?.refreshWeightedIncomeIndicators();
      _this.$closeLoading()
      _this.$Message.success('测算成功');

      props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').tempSave&&props.getSubRegionComponent('RiskInfoMainPage').tempSave(false,true).then(
          ()=>{
            props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refresh()&&props.getSubRegionComponent('RiskInfoMainPage').refreshRiskModelInfo()
          }
      )
      resovle();
      }).catch((e)=>{
        _this.fundList.refresh();
        _this.profitInfo.refresh();
        _this.receiptPaymentInfo.refresh();
        _this.paymentInfo.refresh();
        _this.calInfo.refresh();
        _this.$closeLoading()
        _this.$Modal.warning({
          title:'测算失败',
          content:e.message,
          onOk:()=>{}
        })
      });     
    }).catch(e=>{
      // _this.fundList.refresh();
      // _this.profitInfo.refresh();
      // _this.receiptPaymentInfo.refresh();
      // _this.paymentInfo.refresh();
      // _this.calInfo.refresh();
      _this.$closeLoading()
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
      reject(e);
    })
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
  result.push(_this.calInfo.saveCalculateInfo());
  result.push(_this.paymentInfo.savePaymentInfo());
  result.push(_this.fundList.getSave());
  return result;
}

const beforeSubmit = () => {

  return new Promise((resovle,reject)=>{
    Promise.all([
      _this.calInfo.beforeSubmit(),
      _this.paymentInfo.beforeSubmit(),
      _this.fundList.beforeSubmit()
      ]).then(r=>{
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })


  // return new Promise((resovle,reject)=>{
  //   Promise.all(result).then(r=>{
  //     resovle()
  //   }).catch(e=>{
  //     _this.$closeLoading()
  //     let msg = '';
  //     if("校验不通过"==e||'必输项未填写，请检查！'==e?.message){
  //       msg = '必输项未维护，请先维护后再进行租金测算！'
  //     }else{
  //       msg = e
  //     }
  //     _this.$Modal.warning({
  //       title:'测算失败',
  //       content:msg,
  //       onOk:()=>{}
  //     })
  //     reject(e);
  //   })
  // })
}

//获取租金测算的变更值
const getCalculateInfo = (projAmt,prePaymentBuckle,flag) => {
  _this.paymentInfo.addCalRow(projAmt,prePaymentBuckle,flag)
}

const pushBizType = (value) =>{
  state.bizType = value;
  _this.receiptPaymentInfo?.pushBizType(value)
  _this.calInfo?.oneTimeInvOnchange(bizType)
  _this.paymentInfo?.pushBizType(value)
}

const doImportCal = async (handleType,file,obj)=>{
  if(handleType==='uploading'){
    _this.$openLoading()
  }
  if(handleType=='done'){
    _this.$closeLoading()
    if (file.response.code == '1') {
      _this.$openModal(<CommissionAmtTypeSingle/>, {
        title:"请选择第三方咨询服务费类型",
        params:{bizType:state.bizType,relationType:_this.relationType},
        defaultButton: true,
        ...props,
        onOk: (modal, component) => {
          _this.$openLoading()
          file.response.relationType = _this.relationType
          file.response.relationId = _this.relationId
          file.response.commissionAmtType = component.getData().commissionAmtType
          _this.$rest.post(`/pre/projCredit/copyCalImport2`,file.response).then(async (r) => {
            if (r.code==='2'){
              modal.close();
              _this.$closeLoading()
              await _this.fundList.refresh();
              _this.receiptPaymentInfo.refresh();
              _this.paymentInfo.refresh();
              _this.profitInfo.refresh();
              _this.calInfo.refresh();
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
                  _this.$rest.get(`/pre/projCredit/importCopyCalculate/${_this.relationType}/${_this.relationId}`).then(async (r) => {
                    await _this.fundList.refresh();
                    _this.receiptPaymentInfo.refresh();
                    _this.paymentInfo.refresh();
                    _this.profitInfo.refresh();
                    _this.calInfo.refresh();
                    props.param.refreshBaseInfo&&props.param.refreshBaseInfo()

                    
                    _this.$closeLoading()
                    _this.$Message.success('测算成功');
                    props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').tempSave&&props.getSubRegionComponent('RiskInfoMainPage').tempSave(false,true).then(
                        ()=>{
                          props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refreshRiskModelInfo()
                        }
                    )
                  }).catch((e)=>{
                    _this.fundList.refresh();
                    _this.receiptPaymentInfo.refresh();
                    _this.paymentInfo.refresh();
                    _this.profitInfo.refresh();
                    _this.calInfo.refresh();
                    _this.$closeLoading()
                    Modal.warning({
                      title:'测算失败',
                      content:e.message
                    })
                    // _this.$Message.error(e.message||'测算失败');
                  });
                },
                onCancel:async ()=>{
                  await _this.fundList.refresh();
                  _this.receiptPaymentInfo.refresh();
                  _this.paymentInfo.refresh();
                  _this.profitInfo.refresh();
                  _this.calInfo.refresh();
                  props.param.refreshBaseInfo&&props.param.refreshBaseInfo()
                  _this.$closeLoading()
                }
              })
            }

          }).catch((e)=>{
            _this.fundList.refresh();
            _this.receiptPaymentInfo.refresh();
            _this.paymentInfo.refresh();
            _this.profitInfo.refresh();
            _this.calInfo.refresh();
            _this.$closeLoading()
            Modal.warning({
                      title:'测算失败',
                      content:e.message
                    })
            // _this.$Message.error(e.message||'测算失败');
          });
        },
        onCancel:async ()=>{
          await _this.fundList.refresh();

          _this.receiptPaymentInfo.refresh();
          _this.paymentInfo.refresh();
          _this.profitInfo.refresh();
          _this.calInfo.refresh();
          props.param.refreshBaseInfo&&props.param.refreshBaseInfo()

          
        },
      })

    } else if (file.response.code == '2') {
      await _this.fundList.refresh();

      _this.receiptPaymentInfo.refresh();
      _this.paymentInfo.refresh();
      _this.profitInfo.refresh();
      _this.calInfo.refresh();
      props.param.refreshBaseInfo&&props.param.refreshBaseInfo()

      
      _this.$Message.success('测算成功');
    } else if (file.response.code == '3') {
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
            {file.response.diff.map((i, idx) => {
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
          _this.$rest.get(`/pre/projCredit/importCopyCalculate/${_this.relationType}/${_this.relationId}`).then(async (r) => {
            await _this.fundList.refresh();

            _this.receiptPaymentInfo.refresh();
            _this.paymentInfo.refresh();
            _this.profitInfo.refresh();
            _this.calInfo.refresh();
            props.param.refreshBaseInfo&&props.param.refreshBaseInfo()

            
            _this.$closeLoading()
            _this.$Message.success('测算成功');
            props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').tempSave&&props.getSubRegionComponent('RiskInfoMainPage').tempSave(false,true).then(
                ()=>{
                  props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refres&&props.getSubRegionComponent('RiskInfoMainPage').refreshRiskModelInfo()
                }
            )
          }).catch((e)=>{
            _this.fundList.refresh();
            _this.receiptPaymentInfo.refresh();
            _this.paymentInfo.refresh();
            _this.profitInfo.refresh();
            _this.calInfo.refresh();
            _this.$closeLoading()
            Modal.warning({
                      title:'测算失败',
                      content:e.message
                    })
            // _this.$Message.error(e.message||'测算失败');
          });
        },
        onCancel:async ()=>{
          await _this.fundList.refresh();
          _this.receiptPaymentInfo.refresh();
          _this.paymentInfo.refresh();
          _this.profitInfo.refresh();
          _this.calInfo.refresh();
          props.param.refreshBaseInfo&&props.param.refreshBaseInfo()

          
        }
      })

    }
  }
  if(handleType=='error'){
    _this.fundList.refresh();
    _this.receiptPaymentInfo.refresh();
    _this.paymentInfo.refresh();
    _this.profitInfo.refresh();
    _this.calInfo.refresh();
    _this.$closeLoading()
    //判断是否触发了请求
    if(file&&file.error&&file.error.message){
      _this.$Message.error(file.error.message)
    }else{
      _this.$Message.error("测算表信息不完整或信息有误，请检查！")
    }
  }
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

const refreshCalculateInfo = (bizDirectionSmall,bizType) =>{
  _this.calInfo.refreshInsuranceRate(bizDirectionSmall,bizType)
}
const changeVatInvoiceCopyAmt=()=>{
  _this.paymentInfo.changeVatInvoiceCopyAmt();
}
const _renderLayout = () => {
  return (
      <div>
        {state.readOnly?'':
        <div style={{display:'flex',alignItems:'center',background:'#FFFFFF', width:'100%',paddingBottom:'10px',position:'sticky',top:'0px',zIndex:4}}>
        {/* <Button type={'primary'} onClick={doSave} style={{margin:'10px 0 0 10px'}}>暂存</Button> */}
        <Button type={'primary'} onClick={doCal} style={{margin:'10px 0 0 10px'}}>租金测算</Button>
          <Button onClick={downloadCalFile} style={{margin:'10px 0 0 10px'}}>下载导入模板</Button>
          <div style={{height:'100%',margin:'10px 0px 0px 10px'}}>
             <Upload
              name='导入Excel'
              action={`/pre/projCredit/copycalImport/${props.param.relationType}/${props.param.relationId}/${props.param.projManageId}`}
              onChange={doImportCal}
              contextPath={'pre'}
              customDocumentSuffix={['.xlsm']}/></div>
          <Button type={'secondary'} onClick={exportQuotation} style={{margin:'10px 0 0 10px'}}>生成报价方案</Button>
        </div>}
        <Fieldset legend={'测算信息'} >
          <CalculateInfo
            ref={instance => _this.calInfo = instance}
            reading={state.readOnly}
            formReady={formReady}
            param = {{
              projManageId : props.param.projManageId,
              relationType:props.param.relationType,
              relationId:props.param.relationId,
              pushProjAmt:props.param.pushProjAmt,
              getCalculateInfo:getCalculateInfo,
              bizType:props.param.bizType,
              bizDirectionBig:props.param.bizDirectionBig,
              totalPeriodChange:totalPeriodChange,
              putLeaseTerm:putLeaseTerm }} />
        </Fieldset>
        <Fieldset legend={'投放信息'} >
          <PaymentInfo
            reading={state.readOnly}
            ref={instance => _this.paymentInfo = instance}
            param = {{
              projManageId : props.param.projManageId,
              relationType:props.param.relationType,
              relationId:props.param.relationId,
              bizType:props.param.bizType }}/>
        </Fieldset>
        <Fieldset legend={'收付信息'} >
          <ReceiptPaymentInfo
          ref={instance => _this.receiptPaymentInfo = instance}
          reading={state.readOnly}
          param = {{
              projManageId : props.param.projManageId,
              relationType:props.param.relationType,
              bizType:props.param.bizType,
              relationId:props.param.relationId,
              pushProjAmt:props.param.pushProjAmt }}/>
        </Fieldset>
        <Fieldset legend={'租金计划'} >
          <FundRentPlan
            reading={state.readOnly}
            ref={instance => _this.fundList = instance}
            param = {{
              projManageId : props.param.projManageId,
              relationType:props.param.relationType,
              relationId:props.param.relationId,
              pushProjAmt:props.param.pushProjAmt }} />
        </Fieldset>
        <Fieldset legend={'收益指标'} >
          <ProfitInfo
          reading={state.readOnly}
          ref={instance => _this.profitInfo = instance}
          param = {{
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
