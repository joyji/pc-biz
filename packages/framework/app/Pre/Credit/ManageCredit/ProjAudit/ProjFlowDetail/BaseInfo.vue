<template>
  <component :is='_renderBaseInfo'></component>
  <!-- <Button onClick={addSave}>提交</Button> -->
</template>

<script lang="jsx" setup>
import {DetailInfo, MultiTablePicker,Icon,Tooltip,Spin
} from "@amix/components"
import {eventBus} from '@amix/tools'

import {nextTick, onBeforeMount,onBeforeUnmount,onMounted} from "vue";
import { onUnmounted } from "vue";

let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading","setComment","baseInfoFormReady","bizTypeOnChange","productIdOnChange","baseInfoDataReady","refreshRiskExposureInfo","refreshProductDocumentList","lessorNameOnChange","actualControllerNameOnChange","getSubRegionComponent","refreshCommercialConditionInfo"])
let insThis = {}
insThis.projManageId  = props.param.projManageId ||  props.projManageId

const linkStyle = {display: 'flex', alignItems: 'center', height: '32px'};

const state = reactive({
  evaluationSubjectId : [],
  evaluationSubject : [],
  evaluationIdNo : [],
  defaultSelectedRows:[],
  loading:!props.reading,
  differentiatedPricingId:'',
  certificateCode:'',
  licenseReceivedDate:'',
  licenseRatificationDate:'',
  licenseDueDate:'',
})
onUnmounted(()=>{
})
//#region 列表多选组件操作
const multiTablePickerRef=ref({});

//表单初始化之前,先把 multiDataPicker 的结果数据准备好,放入state.defaultSelectedRows
const fmtDefaultRows = () => {
  state.defaultSelectedRows=[];
  let evaluationSubjectIdStr=insThis.voInfo.getValue('evaluationSubjectId');
  let evaluationSubjectIdArr=evaluationSubjectIdStr?evaluationSubjectIdStr.split(','):[];

  let evaluationSubjectStr=insThis.voInfo.getValue('evaluationSubject');
  let evaluationSubjectArr=evaluationSubjectStr?evaluationSubjectStr.split(','):[];

  let custNameArr=evaluationSubjectArr.map(it=>it.split('|')[0]);
  let custCertificateNoArr=evaluationSubjectArr.map(it=>it.split('|')[1]);

  if(evaluationSubjectIdArr && evaluationSubjectArr && custNameArr && custCertificateNoArr &&
      evaluationSubjectIdArr.length>0 && evaluationSubjectIdArr.length==evaluationSubjectArr.length
      &&  evaluationSubjectIdArr.length==custNameArr.length &&  evaluationSubjectIdArr.length==custCertificateNoArr.length
  ){

    evaluationSubjectIdArr.forEach((it,idx)=>{
      state.defaultSelectedRows.push({id:it,custName:custNameArr[idx],custCertificateNo:custCertificateNoArr[idx]})
    })

  }
  calcEvaluationInfo();
}

//计算表单所需字典,并设置值
const calcEvaluationInfo = () => {
  state.evaluationSubjectId=[];
  state.evaluationSubject=[];
  state.evaluationIdNo=[];

  state.defaultSelectedRows.forEach(it=>{
    state.evaluationSubjectId.push(it.id);
    state.evaluationSubject.push(`${it.custName}|${it.custCertificateNo}`);
    state.evaluationIdNo.push(it.custCertificateNo);
  })

  insThis.voInfo.setData({
    evaluationSubjectId: state.evaluationSubjectId.join(','),
    evaluationSubject :state.evaluationSubject.join(','),
    evaluationIdNo :state.evaluationIdNo.join(','),
  });
}

//单个删除
const removeItem = (id) => {
  state.defaultSelectedRows=state.defaultSelectedRows.filter(it=>it.id!=id);
  nextTick(()=>{
    multiTablePickerRef.value && multiTablePickerRef.value.removeItem && multiTablePickerRef.value.removeItem(state.defaultSelectedRows,id);
  })
  calcEvaluationInfo();
}

//清空
const onClear = () => {
  state.defaultSelectedRows=[];
  calcEvaluationInfo();
}

//点击弹层-确定事件
const onSaveSelected = (rows) => {
  let rowIds=state.defaultSelectedRows.map(it=>it.id);
  if(rows){
    rows.forEach(row=>{
      if(!rowIds.includes(row.id)){
        state.evaluationSubjectId.push(row.id);
        state.evaluationSubject.push((row.custName +'|' + row.custCertificateNo));
        state.evaluationIdNo.push(row.custCertificateNo);

        //用于回写到结果面板上
        state.defaultSelectedRows.push({id:row.id,custName:row.custName,custCertificateNo:row.custCertificateNo});
      }
    })
    calcEvaluationInfo();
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
  insThis.voInfo = voInfo;

  props?.baseInfoDataReady(voInfo)
  state.differentiatedPricingId = voInfo.getValue('differentiatedPricingId');
  insThis.voInfo.setValue('differentiatedPricingId','')
  let bizDirectionBig = insThis.voInfo.getValue('bizDirectionBig')
  props.param.pushBizDirectionBig(bizDirectionBig)
  changeSmallDict();
  changeSegDict();
  showSourceType();
  bizFormWatch();
  setBizTypeDict();
  initActualController();
  actualControllerNameOnChange(insThis.voInfo.getValue('actualControllerName'));
  bizDirectionSegmentationOnChange(insThis.voInfo.getValue('bizDirectionSegmentation'))
  if(!props.reading){
    insThis.voInfo.setItemOnChange('bizDirectionSegmentation',(text)=>bizDirectionSegmentationOnChange(text))
    insThis.voInfo.invoke('getdepartmentName',{departmentId:insThis.voInfo.getValue('departmentId')}).then((res) => {
      if (res && res ==='YL' && insThis.voInfo.getValue('bizDirectionBig') !== '01'){
        insThis.voInfo.setValue('bizDirectionBig','01');
        insThis.voInfo.setValueReadonly('bizDirectionBig',true);
        insThis.voInfo.setItemRequired('actualControllerHolding', true)
        insThis.voInfo.setItemRequired('declarationApprovalMethod', true)
      } else if (res && res ==='CX'&& insThis.voInfo.getValue('bizDirectionBig') !== '02') {
        insThis.voInfo.setValue('bizDirectionBig','02');
        insThis.voInfo.setValueReadonly('bizDirectionBig',true);
      } else if(res){
        insThis.voInfo.setValueReadonly('bizDirectionBig',true);
      }
      state.loading = false;
    })

  }

  insThis.voInfo.setItemTips('projAmt', '不支持用户手工录入/修改项目总额！ 注：租金测算后，系统自动计算项目总额\n')

  if(!props.reading){
    _this.$rest.get(`/pre/projCredit/product/checkProdBizType/${insThis.voInfo.getValue('productId')}`).then(res => {
      if (res) {
        insThis.voInfo.setValueReadonly('bizType',true);
      }
    })
  }

  licenseDataInit()

  // “业务方向（大类）=医疗普惠” 申报通过方式、实控人是否代持，这些字段必填。
  if (insThis.voInfo.getValue('bizDirectionBig') === "01") {
    insThis.voInfo.setItemRequired('actualControllerHolding', true)
    insThis.voInfo.setItemRequired('declarationApprovalMethod', true)
  }

}

const bizDirectionSegmentationOnChange = (text) =>{
  insThis.voInfo.setValue('differentiatedPricingId',null);
  insThis.voInfo.setItemDict('differentiatedPricingId',[])
  if (!text) return;
  insThis.voInfo.invoke('getDifferentiatedPricing',insThis.voInfo.getData()).then((res) => {
    if (res) {
      res.forEach(item => {
        if(item.code===state.differentiatedPricingId){
          insThis.voInfo.setValue('differentiatedPricingId',state.differentiatedPricingId);
        }
      });
      insThis.voInfo.setItemDict('differentiatedPricingId',res);
    }
  })
}
const productIdOnchange = (value) => {
  props.productIdOnChange && props.productIdOnChange(value);
}

const differentiatedPricingIdOnchange = (value) => {
  if (value === '') return
  const dictItems = insThis.voInfo.getDictItems('differentiatedPricingId');
  const filter = dictItems.filter(it=>it.code===value);
  if(filter != null && filter.length > 0 ){
    insThis.voInfo.setValue('differentiatedPricingName',filter[0].name)
  }
}

const lessorNameOnchange = (value) => {
  props.lessorNameOnChange && props.lessorNameOnChange(value,insThis.voInfo.getValue('lessorId'));
}

const actualControllerNameOnChange = (value) => {
  props.actualControllerNameOnChange && props.actualControllerNameOnChange(value);
}

const formReady = (voInfo) =>{
  insThis.voInfo = voInfo;
  fmtDefaultRows();
  props?.baseInfoFormReady(voInfo)
  insThis.voInfo.setItemOnChange('differentiatedPricingId', (value) => differentiatedPricingIdOnchange(value));
  insThis.voInfo.setItemOnChange('lessorName', (value) => lessorNameOnchange(value));
  insThis.voInfo.setItemOnChange('actualControllerName', (value) => actualControllerNameOnChange(value));
  insThis.voInfo.setItemOnChange('bizType', (value) => bizTypeOnchange(value));
  insThis.voInfo.setItemOnChange('productId', (value) => productIdOnchange(value));
  insThis.voInfo.setItemOnChange('bizDirectionSmall', bizDirectionSmallOnchange);
  insThis.voInfo.setItemOnChange('projSource', (value)=>{showSourceType()});
  insThis.voInfo.setItemOnChange('medicalInstitutionLicense', (value)=>{
    licenseDataInit()
  });
  insThis.voInfo.setItemOnChange('bizDirectionBig',bizDirectionBigOnChange);


  insThis.voInfo.setItemTemplate('lesseeName', (text, record, i) => {
    return <a onClick={() => toDetail(record, props.reading)}>{text}</a>;
  })
  if(!props.reading){
    insThis.voInfo.addValidate('afterToday', (value, object) => {
      return new Promise((resolve, reject) => {
        let today = new Date();
        today.setHours(0,0,0,0);
        if (value==null||(Date.parse(value) )>=today.getTime()) {
          resolve({passed:true})
        }else{
          resolve({
            passed: false,
            message: '必须大于等于当前日期'
          })

        }
      })
    });

    insThis.voInfo.addValidate('beforeToday', (value, object) => {
      return new Promise((resolve, reject) => {
        let today = new Date();
        today.setHours(24,0,0,0);
        if (value==null||(Date.parse(value) ) < today.getTime()) {
          resolve({passed:true})
        }else{
          resolve({
            passed: false,
            message: '必须小于等于当前日期'
          })

        }
      })
    });
  }

  initBizCat();

  let taskDefKey = props.param?.workflowTask?.taskDefKey;
  let finishTime = props.param?.workflowTask?.finishTime;
  if(taskDefKey==="manageCreditFlow1011"&&!finishTime
      && (props.param.workflowTask?.assignee === _this.$cache.getUser().id
          || props.param.workflowTask?.owner === _this.$cache.getUser().id)){
    insThis.voInfo.setItemSuffix('productName', () => {
      return (
          <>
            <DataTablePicker
                dataFormId="product-prodQueryToolsList"
                params={{}}
                contextPath="prod"
                selectionType={"single"}
                pageSize={10}
                title = '请选择金融产品'
                onOk={(e, row) => {
                  if(row){
                    insThis.voInfo.setData({
                      productId: row.productCode,
                      productName :row.productName
                    });
                    _this.$rest.get(`/pre/projCredit/cust/updateProjProductDocumentList/${insThis.projManageId}/${row.productCode}/${row.productName}`)
                        .then(res => {
                          if (res && res.code === '00000000') {
                            props.refreshProductDocumentList&&props.refreshProductDocumentList()
                            props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refreshRiskModelInfo()
                          }
                        }).catch(error => {
                      // 处理异常
                      console.log('更新金融产品信息发生错误:'+error);
                    })
                  }
                }}
            /></>
      );
    });
  }
  if(!props.reading){
    //9月11日 修改为不可变更金融产品
    //9月13日 又改成可变更金融产品, 变更时要加校验
    insThis.voInfo.setItemSuffix('productName', () => {
      return (
          <>
            <DataTablePicker
                dataFormId="product-prodQueryToolsList"
                params={{}}
                contextPath="prod"
                selectionType={"single"}
                pageSize={10}
                title = '请选择金融产品'
                onOk={(e, row) => {
                  if (row) {
                    _this.$rest.get(`/pre/projCredit/product/checkProd/${insThis.projManageId}/${row.productCode}/${insThis.voInfo.getValue('bizType')}`).then(res => {
                      if (res && res.code === '00000000') {
                        insThis.voInfo.setData({
                          productId: row.productCode,
                          productName: row.productName
                        });
                        _this.$rest.get(`/pre/projCredit/cust/updateProjProductDocumentList/${insThis.projManageId}/${row.productCode}/${row.productName}`)
                            .then(res => {
                              if (res && res.code === '00000000') {
                                props.refreshProductDocumentList && props.refreshProductDocumentList()
                                props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refreshRiskModelInfo()
                              }
                            }).catch(error => {
                          // 处理异常
                          console.log('更新金融产品信息发生错误:' + error);
                        })
                      } else {
                        _this.$Message.error(res.msg);
                      }
                    }).catch(error => {
                      // 处理异常
                      console.log('更新金融产品信息发生错误:' + error);
                    })
                  }
                }}
            /></>
      );
    });
    // insThis.voInfo.setItemText('productName',()=>{
    //   return (<><Button onClick={clearProduct}>{'清除'}</Button> </>)
    // })

    insThis.voInfo.setItemSuffix('actualControllerName', () => {
      return (
          <DataTablePicker
              dataFormId="cust-custAll_Picker_ActualController"
              params={{}}
              selectionType={"single"}
              pageSize={10}
              openAdSearch={true}
              contextPath="cust"
              title = '请选择实控人'
              onOk={(e, row) => {
                if(row){
                  _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${insThis.voInfo.getData().productId}/${insThis.voInfo.getData().actualControllerId}/${insThis.voInfo.getData().actualControllerName}/${"Control"}/${'1'}`)
                      .then(res => {
                        if (res && res.code === '00000000') {
                          props.refreshProductDocumentList&&props.refreshProductDocumentList()
                        }
                      }).catch(error => {
                    // 处理异常
                    console.log('删除实际控制人信息发生错误:'+error);
                  })
                  insThis.voInfo.setData({
                    actualControllerId: row.id,
                    actualControllerName :row.custName,
                    actualIdNo :row.custCertificateNo,
                  });
                  _this.$rest.get(`/pre/projCredit/cust/updateRoleProjProductDocumentList/${insThis.projManageId}/${insThis.voInfo.getData().productId}/${row.id}/${row.custName}/${'Control'}/${'0'}`)
                      .then(res => {
                        if (res && res.code === '00000000') {
                          props.refreshProductDocumentList&&props.refreshProductDocumentList()
                          props.refreshRiskExposureInfo&&props.refreshRiskExposureInfo()
                        }
                      }).catch(error => {
                    // 处理异常
                    console.log('更新实际控制人信息发生错误:'+error);
                  })
                }
              }}
          />
      );
    });
  }

  //使用多选列表组件:MultiTablePicker
  insThis.voInfo.setItemTemplate('evaluationSubject',(text,record,index)=>{
    return <div style={{width:'100%'}}>
      <MultiTablePicker ref={multiTablePickerRef}
                        dataFormId = {"cust-custAll_Picker_EvaluationSubject"}
                        title = {'请选择评估主体'}
                        openAdSearch={true}
                        pageSize = {10}
                        contextPath= {'cust'}
                        majorKey = {'id'}
                        majorText = {'custName'}
                        defaultSelectedRows={state.defaultSelectedRows}
                        readOnly={props.reading}
                        showClearBtn={!props.reading}
                        onClear={onClear}
                        onOk = {onSaveSelected}
                        iconClick={chooseData} >
        {{
          //此处需要拼接 名称和信用码,需要使用 result 插槽,来自定义显示结果
          result:()=>
              <div class='pickerResult'>
                { state.defaultSelectedRows &&  state.defaultSelectedRows.length>0 ?
                    state.defaultSelectedRows.map((it)=>
                        <div class="seletedItem">
                          <span class="txt">{it['custName'] +' '+it['custCertificateNo' ]}</span>
                          {props.reading ?'':<Icon onClick={()=>removeItem(it['id'])} type='Icon-Btn-Delete3' style={{color:'red',fontSize:'22px'}}></Icon>}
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
  insThis.voInfo.setItemLabelSuffix('differentiatedPricingId',<Tooltip title={'请先录入业务方向（大类）、业务方向（小类）、业务方向（细分），再选择【差异化定价】！'} placement={'right'}>
    <Icon type='gy-question' style={{fontSize:'18px',color:'blue',verticalAlign:'middle',cursor:'default',marginLeft:'4px',color:'#C5C5C5'}} />
  </Tooltip>)
}

const toDetail = (record,readOnly)=> {
  _this.$flexTabs.open('客户详情','Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    id :insThis.voInfo.getValue('lesseeId'),
    authCheck: true,
    readOnly
  })
}

const clearProduct = ()=>{
  insThis.voInfo.setValue('productId',null);
  insThis.voInfo.setValue('productName',null);
}

const setBizTypeDict = ()=>{
  if(props.reading){return;}
  let bizType = insThis.voInfo.getValue('bizType');
  let showSupply = ['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(bizType);
  let bizTypeDict = insThis.voInfo.getDictItems('bizType');
  if(showSupply){
    insThis.voInfo.setItemDict('bizType',()=>{
      return bizTypeDict.filter(item => ['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].contains(item.code));
    })
  }else{
    insThis.voInfo.setItemDict('bizType',()=>{
      return bizTypeDict.filter(item => ['BACK_LEASE_MOV','BACK_LEASE_IMMOV','BACK_OF_NEW_LEASE_MOV'].contains(item.code));
    })
  }
}

const disabledDate = (current) => {
  return current && current <= dayjs().endOf("day").subtract(1, "day");
};

const showSourceType =() =>{
  //项目来源=线上推荐时，展示该字段；
  let projSource = insThis.voInfo.getValue('projSource');
  if('1'==projSource){
    insThis.voInfo.setItemVisible('projSourceType',true);
    insThis.voInfo.setItemVisible('projSourceName',true);
    insThis.voInfo.setItemRequired('projSourceType',true);
    insThis.voInfo.setItemRequired('projSourceName',true);
  }else{
    insThis.voInfo.setItemVisible('projSourceType',false);
    insThis.voInfo.setItemVisible('projSourceName',false);
    insThis.voInfo.setItemRequired('projSourceType',false);
    insThis.voInfo.setItemRequired('projSourceName',false);
    if(props.reading){return;}
    insThis.voInfo.setValue('projSourceType',null);
    insThis.voInfo.setValue('projSourceName',null);
  }
}

//业务方向
const initBizCat = ()=>{
  //业务方向（大类）
  let bizDirectionBig = insThis.voInfo.getValue('bizDirectionBig');
  //业务方向（小类）
  let bizDirectionSmall = insThis.voInfo.getValue('bizDirectionSmall');
  //业务方向细分
  let bizDirectionSegmentation = insThis.voInfo.getValue('bizDirectionSegmentation');

  let bigDict = insThis.voInfo.getDictItems('bizDirectionBig');
  insThis.voInfo.setItemDict('bizDirectionBig',()=>{
    return bigDict.filter(item => ['01', '02'].contains(item.code));
  })
  let smallDict = insThis.voInfo.getDictItems('bizDirectionSmall');
  insThis.smallDict = smallDict;
  let segDict = insThis.voInfo.getDictItems('bizDirectionSegmentation');
  insThis.segDict = segDict;
}


const setProjAmt = (value) => {
  // insThis.voInfo.setValue('projAmt',value);
}


const bizTypeOnchange = (value) => {
  props.bizTypeOnChange && props.bizTypeOnChange(value);
  if(props.reading){return;}
  insThis.voInfo.setValue('bizDirectionSmall',null);
  insThis.voInfo.setValue('bizDirectionSegmentation',null);
  changeSmallDict();
  bizFormWatch();
}
const bizFormWatch = ()=>{
  let bizType= insThis.voInfo.getValue('bizType');
  if(props.reading){return;}
  if(!bizType){
    insThis.voInfo.setValue('bizForm',null);
  }else{
    let isDirect = (bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(bizType)
    insThis.voInfo.setValue('bizForm',isDirect?'1':'2');
  }
}

// 发起岗：
// 	大类为医疗，许可证状态字段可见
// 许可证状态为空，获取客户信息，
// 			如果获取成功，则修改状态为已取得。
// 				业务小类，非宠物时，许可证状态为已取得时，许可证编号、许可证收到日、许可证批准日、许可证到期日必填。
// 				业务小类，宠物时，许可证状态为已取得时，许可证编号、许可证收到日、许可证批准日、许可证到期日非必填。
// 			未获取成功，则修改状态为未取得。许可证编号、许可证收到日、许可证批准日、许可证到期日非必填。
// 	大类为医疗且许可证状态不为空，
// 		状态不为已取得，许可证编号、许可证收到日、许可证批准日、许可证到期日非必填。清空对应字段，并页面缓存
// 状态为已取得
// 业务小类，非宠物时，许可证状态为已取得时，许可证编号、许可证收到日、许可证批准日、许可证到期日必填。
// 			业务小类，宠物时，许可证状态为已取得时，许可证编号、许可证收到日、许可证批准日、许可证到期日非必填。
// 			取值页面数据，如果页面数据都为空，则取数据库数据，如果数据库为空，则取客户信息
// 大类不为医疗，许可证状态、许可证编号、许可证收到日、许可证批准日、许可证到期日不可见非必填。
//
// 其他非信审岗：
// 	大类为医疗，许可证状态字段可见
// 大类不为医疗，许可证状态不可见
// 状态不为已取得，许可证编号、许可证收到日、许可证批准日、许可证到期日非必填。
// 	状态为已取得
// 业务小类，非宠物时，许可证状态为已取得时，许可证编号、许可证收到日、许可证批准日、许可证到期日必填。
// 		业务小类，宠物时，许可证状态为已取得时，许可证编号、许可证收到日、许可证批准日、许可证到期日非必填。
//
// 信审岗：
// 	大类为医疗，许可证状态字段可见
// 大类不为医疗，许可证状态不可见
// 状态不为已取得，许可证编号、许可证收到日、许可证批准日、许可证到期日非必填。清空对应字段，并页面缓存
// 状态为已取得
// 业务小类，非宠物时，许可证状态为已取得时，许可证编号、许可证收到日、许可证批准日、许可证到期日必填。
// 		业务小类，宠物时，许可证状态为已取得时，许可证编号、许可证收到日、许可证批准日、许可证到期日非必填。
// 		取值页面数据，如果页面数据都为空，则取数据库数据，如果数据库为空，则取发起岗数据
//
//
// 页面缓存：
// 	当已取得切换为其他时，记录当前许可证编号、许可证收到日、许可证批准日、许可证到期日字段的值
const licenseDataInit = () => {
  if(props.reading) { //信审节点、其他只读
    let taskDefKey = props.param.workflowTask?.taskDefKey;
    let finishTime = props.param.workflowTask?.finishTime;
    if(((taskDefKey==="manageCreditFlow1011"&&!finishTime) || (taskDefKey==="manageCreditFlow2011"&&!finishTime)|| (taskDefKey==="manageCreditFlow3011"&&!finishTime))
        && (props.param.workflowTask?.assignee === _this.$cache.getUser().id || props.param.workflowTask?.owner === _this.$cache.getUser().id)){//信审节点
      if (insThis.voInfo.getValue("bizDirectionBig") === "01") {
        insThis.voInfo.setItemVisible('medicalInstitutionLicense',true);
        insThis.voInfo.setItemTemplate('medicalInstitutionLicense',(text)=>{
          return <div style={{width:'100%'}}> <RadioBox style={{width:'100%'}}
                                                      options={insThis.voInfo.getDictItems('medicalInstitutionLicense')}
                                                      value={text}
                                                      onChange={value=>insThis.voInfo.setValue('medicalInstitutionLicense',value)}/></div>
        })


        if (insThis.voInfo.getValue("medicalInstitutionLicense") === "2") {
          if (state.certificateCode || state.licenseReceivedDate || state.licenseRatificationDate || state.licenseDueDate) {
            insThis.voInfo.setValue('certificateCode',state.certificateCode);
            insThis.voInfo.setValue('licenseReceivedDate',state.licenseReceivedDate);
            insThis.voInfo.setValue('licenseRatificationDate',state.licenseRatificationDate);
            insThis.voInfo.setValue('licenseDueDate',state.licenseDueDate);

            insThis.voInfo.setItemVisible('certificateCode',true);
            insThis.voInfo.setItemVisible('licenseReceivedDate',true);
            insThis.voInfo.setItemVisible('licenseRatificationDate',true);
            insThis.voInfo.setItemVisible('licenseDueDate',true);

            if (insThis.voInfo.getValue("bizDirectionSmall") !== "0103") {
              insThis.voInfo.setItemRequired('certificateCode',true);
              insThis.voInfo.setItemRequired('licenseReceivedDate',true);
              insThis.voInfo.setItemRequired('licenseRatificationDate',true);
              insThis.voInfo.setItemRequired('licenseDueDate',true);
            } else {
              insThis.voInfo.setItemRequired('certificateCode',false);
              insThis.voInfo.setItemRequired('licenseReceivedDate',false);
              insThis.voInfo.setItemRequired('licenseRatificationDate',false);
              insThis.voInfo.setItemRequired('licenseDueDate',false);
              nextTick(()=>{
                insThis.voInfo.validateItem('certificateCode');
                insThis.voInfo.validateItem('licenseReceivedDate');
                insThis.voInfo.validateItem('licenseRatificationDate');
                insThis.voInfo.validateItem('licenseDueDate');
              })
            }
          } else {
            insThis.voInfo.invoke('getCustlicenseDataForDBOrFirest',{projManageId:insThis.projManageId,lesseeId:insThis.voInfo.getValue('lesseeId')}).then((res) => {
              const date = new Date();
              const fullYear = date.getFullYear();
              const month = date.getMonth();
              const day = date.getDate();

              if (res && res.certificateCode && new Date(res.licenseDueDate.split(' ')[0]) > new Date(fullYear+'-'+month+'-'+day)) {
                if(res.certificateCode){
                  insThis.voInfo.setValue('certificateCode',res.certificateCode)
                }
                if(res.licenseReceivedDate){
                  insThis.voInfo.setValue('licenseReceivedDate',res.licenseReceivedDate)
                }
                if(res.licenseRatificationDate){
                  insThis.voInfo.setValue('licenseRatificationDate',res.licenseRatificationDate)
                }
                if(res.licenseDueDate){
                  insThis.voInfo.setValue('licenseDueDate',res.licenseDueDate)
                }
                insThis.voInfo.setItemVisible('certificateCode',true);
                insThis.voInfo.setItemVisible('licenseReceivedDate',true);
                insThis.voInfo.setItemVisible('licenseRatificationDate',true);
                insThis.voInfo.setItemVisible('licenseDueDate',true);

                if (insThis.voInfo.getValue("bizDirectionSmall") !== "0103") {
                  insThis.voInfo.setItemRequired('certificateCode',true);
                  insThis.voInfo.setItemRequired('licenseReceivedDate',true);
                  insThis.voInfo.setItemRequired('licenseRatificationDate',true);
                  insThis.voInfo.setItemRequired('licenseDueDate',true);
                } else {
                  insThis.voInfo.setItemRequired('certificateCode',false);
                  insThis.voInfo.setItemRequired('licenseReceivedDate',false);
                  insThis.voInfo.setItemRequired('licenseRatificationDate',false);
                  insThis.voInfo.setItemRequired('licenseDueDate',false);
                  nextTick(()=>{
                    insThis.voInfo.validateItem('certificateCode');
                    insThis.voInfo.validateItem('licenseReceivedDate');
                    insThis.voInfo.validateItem('licenseRatificationDate');
                    insThis.voInfo.validateItem('licenseDueDate');
                  })
                }
              } else {
                insThis.voInfo.setItemVisible('certificateCode',true);
                insThis.voInfo.setItemVisible('licenseReceivedDate',true);
                insThis.voInfo.setItemVisible('licenseRatificationDate',true);
                insThis.voInfo.setItemVisible('licenseDueDate',true);

                if (insThis.voInfo.getValue("bizDirectionSmall") !== "0103") {
                  insThis.voInfo.setItemRequired('certificateCode',true);
                  insThis.voInfo.setItemRequired('licenseReceivedDate',true);
                  insThis.voInfo.setItemRequired('licenseRatificationDate',true);
                  insThis.voInfo.setItemRequired('licenseDueDate',true);
                } else {
                  insThis.voInfo.setItemRequired('certificateCode',false);
                  insThis.voInfo.setItemRequired('licenseReceivedDate',false);
                  insThis.voInfo.setItemRequired('licenseRatificationDate',false);
                  insThis.voInfo.setItemRequired('licenseDueDate',false);
                  nextTick(()=>{
                    insThis.voInfo.validateItem('certificateCode');
                    insThis.voInfo.validateItem('licenseReceivedDate');
                    insThis.voInfo.validateItem('licenseRatificationDate');
                    insThis.voInfo.validateItem('licenseDueDate');
                  })
                }
              }
            })
          }
        } else {
          state.certificateCode = insThis.voInfo.getValue('certificateCode')
          state.licenseReceivedDate = insThis.voInfo.getValue('licenseReceivedDate')
          state.licenseRatificationDate = insThis.voInfo.getValue('licenseRatificationDate')
          state.licenseDueDate = insThis.voInfo.getValue('licenseDueDate')

          insThis.voInfo.setValue('certificateCode',null);
          insThis.voInfo.setValue('licenseReceivedDate',null);
          insThis.voInfo.setValue('licenseRatificationDate',null);
          insThis.voInfo.setValue('licenseDueDate',null);

          insThis.voInfo.setItemVisible('certificateCode',false);
          insThis.voInfo.setItemVisible('licenseReceivedDate',false);
          insThis.voInfo.setItemVisible('licenseRatificationDate',false);
          insThis.voInfo.setItemVisible('licenseDueDate',false);

          insThis.voInfo.setItemRequired('certificateCode',false);
          insThis.voInfo.setItemRequired('licenseReceivedDate',false);
          insThis.voInfo.setItemRequired('licenseRatificationDate',false);
          insThis.voInfo.setItemRequired('licenseDueDate',false);
        }
      } else {
        insThis.voInfo.setItemVisible('medicalInstitutionLicense',false);
        insThis.voInfo.setItemVisible('certificateCode',false);
        insThis.voInfo.setItemVisible('licenseReceivedDate',false);
        insThis.voInfo.setItemVisible('licenseRatificationDate',false);
        insThis.voInfo.setItemVisible('licenseDueDate',false);

        insThis.voInfo.setItemRequired('certificateCode',false);
        insThis.voInfo.setItemRequired('licenseReceivedDate',false);
        insThis.voInfo.setItemRequired('licenseRatificationDate',false);
        insThis.voInfo.setItemRequired('licenseDueDate',false);
      }
    } else {//其他只读
      if (insThis.voInfo.getValue("bizDirectionBig") === "01") {
        insThis.voInfo.setItemVisible('medicalInstitutionLicense',true);
        if (insThis.voInfo.getValue("medicalInstitutionLicense") === "2") {
          insThis.voInfo.setItemVisible('certificateCode',true);
          insThis.voInfo.setItemVisible('licenseReceivedDate',true);
          insThis.voInfo.setItemVisible('licenseRatificationDate',true);
          insThis.voInfo.setItemVisible('licenseDueDate',true);

          if (insThis.voInfo.getValue("bizDirectionSmall") !== "0103") {
            insThis.voInfo.setItemRequired('certificateCode',true);
            insThis.voInfo.setItemRequired('licenseReceivedDate',true);
            insThis.voInfo.setItemRequired('licenseRatificationDate',true);
            insThis.voInfo.setItemRequired('licenseDueDate',true);
          } else {
            insThis.voInfo.setItemRequired('certificateCode',false);
            insThis.voInfo.setItemRequired('licenseReceivedDate',false);
            insThis.voInfo.setItemRequired('licenseRatificationDate',false);
            insThis.voInfo.setItemRequired('licenseDueDate',false);
            nextTick(()=>{
              insThis.voInfo.validateItem('certificateCode');
              insThis.voInfo.validateItem('licenseReceivedDate');
              insThis.voInfo.validateItem('licenseRatificationDate');
              insThis.voInfo.validateItem('licenseDueDate');
            })
          }
        } else {
          insThis.voInfo.setItemVisible('certificateCode',false);
          insThis.voInfo.setItemVisible('licenseReceivedDate',false);
          insThis.voInfo.setItemVisible('licenseRatificationDate',false);
          insThis.voInfo.setItemVisible('licenseDueDate',false);

          insThis.voInfo.setItemRequired('certificateCode',false);
          insThis.voInfo.setItemRequired('licenseReceivedDate',false);
          insThis.voInfo.setItemRequired('licenseRatificationDate',false);
          insThis.voInfo.setItemRequired('licenseDueDate',false);
        }
      } else {
        insThis.voInfo.setItemVisible('medicalInstitutionLicense',false);
        insThis.voInfo.setItemVisible('certificateCode',false);
        insThis.voInfo.setItemVisible('licenseReceivedDate',false);
        insThis.voInfo.setItemVisible('licenseRatificationDate',false);
        insThis.voInfo.setItemVisible('licenseDueDate',false);

        insThis.voInfo.setItemRequired('medicalInstitutionLicense',false);
        insThis.voInfo.setItemRequired('certificateCode',false);
        insThis.voInfo.setItemRequired('licenseReceivedDate',false);
        insThis.voInfo.setItemRequired('licenseRatificationDate',false);
        insThis.voInfo.setItemRequired('licenseDueDate',false);
      }
    }
  } else if (!props.reading) { // 发起节点
    if (insThis.voInfo.getValue("bizDirectionBig") === "01") {
      insThis.voInfo.setItemVisible('medicalInstitutionLicense',true);
      if (!insThis.voInfo.getValue("medicalInstitutionLicense")) {
        insThis.voInfo.invoke('getCustlicenseData',{lesseeId:insThis.voInfo.getValue('lesseeId')}).then((res) => {
          const date = new Date();
          const fullYear = date.getFullYear();
          const month = date.getMonth();
          const day = date.getDate();

          if (res && res.certificateCode && new Date(res.licenseDueDate.split(' ')[0]) > new Date(fullYear+'-'+month+'-'+day)) {
            if(res.certificateCode){
              insThis.voInfo.setValue('certificateCode',res.certificateCode)
            }
            if(res.licenseReceivedDate){
              insThis.voInfo.setValue('licenseReceivedDate',res.licenseReceivedDate)
            }
            if(res.licenseRatificationDate){
              insThis.voInfo.setValue('licenseRatificationDate',res.licenseRatificationDate)
            }
            if(res.licenseDueDate){
              insThis.voInfo.setValue('licenseDueDate',res.licenseDueDate)
            }
            if(!insThis.voInfo.getValue('medicalInstitutionLicense')){
              insThis.voInfo.setData({
                medicalInstitutionLicense: '2'
              });
            }

            insThis.voInfo.setItemVisible('certificateCode',true);
            insThis.voInfo.setItemVisible('licenseReceivedDate',true);
            insThis.voInfo.setItemVisible('licenseRatificationDate',true);
            insThis.voInfo.setItemVisible('licenseDueDate',true);

            if (insThis.voInfo.getValue("bizDirectionSmall") !== "0103") {
              insThis.voInfo.setItemRequired('certificateCode',true);
              insThis.voInfo.setItemRequired('licenseReceivedDate',true);
              insThis.voInfo.setItemRequired('licenseRatificationDate',true);
              insThis.voInfo.setItemRequired('licenseDueDate',true);
            } else {
              insThis.voInfo.setItemRequired('certificateCode',false);
              insThis.voInfo.setItemRequired('licenseReceivedDate',false);
              insThis.voInfo.setItemRequired('licenseRatificationDate',false);
              insThis.voInfo.setItemRequired('licenseDueDate',false);
              nextTick(()=>{
                insThis.voInfo.validateItem('certificateCode');
                insThis.voInfo.validateItem('licenseReceivedDate');
                insThis.voInfo.validateItem('licenseRatificationDate');
                insThis.voInfo.validateItem('licenseDueDate');
              })
            }

            insThis.voInfo.setItemNotes('licenseDueDate', () => {
              return <a style={linkStyle} onClick={initBizLicenseExpireDate}>长期有效</a>
            });
          } else {
            insThis.voInfo.setValue('medicalInstitutionLicense','3');
            insThis.voInfo.setItemVisible('certificateCode',false);
            insThis.voInfo.setItemVisible('licenseReceivedDate',false);
            insThis.voInfo.setItemVisible('licenseRatificationDate',false);
            insThis.voInfo.setItemVisible('licenseDueDate',false);

            insThis.voInfo.setItemRequired('certificateCode',false);
            insThis.voInfo.setItemRequired('licenseReceivedDate',false);
            insThis.voInfo.setItemRequired('licenseRatificationDate',false);
            insThis.voInfo.setItemRequired('licenseDueDate',false);
          }
        })
      } else if (insThis.voInfo.getValue("medicalInstitutionLicense") === "2") {
        insThis.voInfo.setItemVisible('certificateCode',true);
        insThis.voInfo.setItemVisible('licenseReceivedDate',true);
        insThis.voInfo.setItemVisible('licenseRatificationDate',true);
        insThis.voInfo.setItemVisible('licenseDueDate',true);

        insThis.voInfo.setItemNotes('licenseDueDate', () => {
          return <a style={linkStyle} onClick={initBizLicenseExpireDate}>长期有效</a>
        });

        if (state.certificateCode || state.licenseReceivedDate || state.licenseRatificationDate || state.licenseDueDate) {
          insThis.voInfo.setValue('certificateCode',state.certificateCode);
          insThis.voInfo.setValue('licenseReceivedDate',state.licenseReceivedDate);
          insThis.voInfo.setValue('licenseRatificationDate',state.licenseRatificationDate);
          insThis.voInfo.setValue('licenseDueDate',state.licenseDueDate);

          if (insThis.voInfo.getValue("bizDirectionSmall") !== "0103") {
            insThis.voInfo.setItemRequired('certificateCode',true);
            insThis.voInfo.setItemRequired('licenseReceivedDate',true);
            insThis.voInfo.setItemRequired('licenseRatificationDate',true);
            insThis.voInfo.setItemRequired('licenseDueDate',true);
          } else {
            insThis.voInfo.setItemRequired('certificateCode',false);
            insThis.voInfo.setItemRequired('licenseReceivedDate',false);
            insThis.voInfo.setItemRequired('licenseRatificationDate',false);
            insThis.voInfo.setItemRequired('licenseDueDate',false);
            nextTick(()=>{
              insThis.voInfo.validateItem('certificateCode');
              insThis.voInfo.validateItem('licenseReceivedDate');
              insThis.voInfo.validateItem('licenseRatificationDate');
              insThis.voInfo.validateItem('licenseDueDate');
            })
          }
        } else {
          insThis.voInfo.invoke('getCustlicenseDataForDB',{projManageId:insThis.projManageId,lesseeId:insThis.voInfo.getValue('lesseeId')}).then((res) => {
            const date = new Date();
            const fullYear = date.getFullYear();
            const month = date.getMonth();
            const day = date.getDate();

            if (res && res.certificateCode && new Date(res.licenseDueDate.split(' ')[0]) > new Date(fullYear+'-'+month+'-'+day)) {
              if(res.certificateCode){
                insThis.voInfo.setValue('certificateCode',res.certificateCode)
              }
              if(res.licenseReceivedDate){
                insThis.voInfo.setValue('licenseReceivedDate',res.licenseReceivedDate)
              }
              if(res.licenseRatificationDate){
                insThis.voInfo.setValue('licenseRatificationDate',res.licenseRatificationDate)
              }
              if(res.licenseDueDate){
                insThis.voInfo.setValue('licenseDueDate',res.licenseDueDate)
              }
              insThis.voInfo.setItemVisible('certificateCode',true);
              insThis.voInfo.setItemVisible('licenseReceivedDate',true);
              insThis.voInfo.setItemVisible('licenseRatificationDate',true);
              insThis.voInfo.setItemVisible('licenseDueDate',true);

              if (insThis.voInfo.getValue("bizDirectionSmall") !== "0103") {
                insThis.voInfo.setItemRequired('certificateCode',true);
                insThis.voInfo.setItemRequired('licenseReceivedDate',true);
                insThis.voInfo.setItemRequired('licenseRatificationDate',true);
                insThis.voInfo.setItemRequired('licenseDueDate',true);
              } else {
                insThis.voInfo.setItemRequired('certificateCode',false);
                insThis.voInfo.setItemRequired('licenseReceivedDate',false);
                insThis.voInfo.setItemRequired('licenseRatificationDate',false);
                insThis.voInfo.setItemRequired('licenseDueDate',false);
                nextTick(()=>{
                  insThis.voInfo.validateItem('certificateCode');
                  insThis.voInfo.validateItem('licenseReceivedDate');
                  insThis.voInfo.validateItem('licenseRatificationDate');
                  insThis.voInfo.validateItem('licenseDueDate');
                })
              }
            } else {
              insThis.voInfo.setItemVisible('certificateCode',true);
              insThis.voInfo.setItemVisible('licenseReceivedDate',true);
              insThis.voInfo.setItemVisible('licenseRatificationDate',true);
              insThis.voInfo.setItemVisible('licenseDueDate',true);

              if (insThis.voInfo.getValue("bizDirectionSmall") !== "0103") {
                insThis.voInfo.setItemRequired('certificateCode',true);
                insThis.voInfo.setItemRequired('licenseReceivedDate',true);
                insThis.voInfo.setItemRequired('licenseRatificationDate',true);
                insThis.voInfo.setItemRequired('licenseDueDate',true);
              } else {
                insThis.voInfo.setItemRequired('certificateCode',false);
                insThis.voInfo.setItemRequired('licenseReceivedDate',false);
                insThis.voInfo.setItemRequired('licenseRatificationDate',false);
                insThis.voInfo.setItemRequired('licenseDueDate',false);
                nextTick(()=>{
                  insThis.voInfo.validateItem('certificateCode');
                  insThis.voInfo.validateItem('licenseReceivedDate');
                  insThis.voInfo.validateItem('licenseRatificationDate');
                  insThis.voInfo.validateItem('licenseDueDate');
                })
              }
            }
          })
        }
      } else {
        state.certificateCode = insThis.voInfo.getValue('certificateCode')?insThis.voInfo.getValue('certificateCode'):state.certificateCode
        state.licenseReceivedDate = insThis.voInfo.getValue('licenseReceivedDate')?insThis.voInfo.getValue('licenseReceivedDate'):state.licenseReceivedDate
        state.licenseRatificationDate = insThis.voInfo.getValue('licenseRatificationDate')?insThis.voInfo.getValue('licenseRatificationDate'):state.licenseRatificationDate
        state.licenseDueDate = insThis.voInfo.getValue('licenseDueDate')?insThis.voInfo.getValue('licenseDueDate'):state.licenseDueDate

        insThis.voInfo.setValue('certificateCode',null);
        insThis.voInfo.setValue('licenseReceivedDate',null);
        insThis.voInfo.setValue('licenseRatificationDate',null);
        insThis.voInfo.setValue('licenseDueDate',null);

        insThis.voInfo.setItemVisible('certificateCode',false);
        insThis.voInfo.setItemVisible('licenseReceivedDate',false);
        insThis.voInfo.setItemVisible('licenseRatificationDate',false);
        insThis.voInfo.setItemVisible('licenseDueDate',false);

        insThis.voInfo.setItemRequired('certificateCode',false);
        insThis.voInfo.setItemRequired('licenseReceivedDate',false);
        insThis.voInfo.setItemRequired('licenseRatificationDate',false);
        insThis.voInfo.setItemRequired('licenseDueDate',false);
      }
    } else {
      if (!insThis.voInfo.getValue('medicalInstitutionLicense'))
        insThis.voInfo.setValue('medicalInstitutionLicense','1');
      insThis.voInfo.setValue('certificateCode',null);
      insThis.voInfo.setValue('licenseReceivedDate',null);
      insThis.voInfo.setValue('licenseRatificationDate',null);
      insThis.voInfo.setValue('licenseDueDate',null);

      insThis.voInfo.setItemVisible('medicalInstitutionLicense',false);
      insThis.voInfo.setItemVisible('certificateCode',false);
      insThis.voInfo.setItemVisible('licenseReceivedDate',false);
      insThis.voInfo.setItemVisible('licenseRatificationDate',false);
      insThis.voInfo.setItemVisible('licenseDueDate',false);

      insThis.voInfo.setItemRequired('medicalInstitutionLicense',false);
      insThis.voInfo.setItemRequired('certificateCode',false);
      insThis.voInfo.setItemRequired('licenseReceivedDate',false);
      insThis.voInfo.setItemRequired('licenseRatificationDate',false);
      insThis.voInfo.setItemRequired('licenseDueDate',false);
    }
  }
}

const bizDirectionBigOnChange = ()=>{
  let bizDirectionBig = insThis.voInfo.getValue('bizDirectionBig');
  props.param.pushBizDirectionBig(bizDirectionBig);
  changeSmallDict();
  licenseDataInit();
  if(props.reading){return;}
  insThis.voInfo.setValue('bizDirectionSmall',null);
  insThis.voInfo.setValue('bizDirectionSegmentation',null);

}

const bizDirectionSmallOnchange = (value)=>{
  if(props.reading){return;}
  insThis.voInfo.setValue('bizDirectionSegmentation',null);
  changeSegDict();
  changeSegDictValue();
  insThis.voInfo.saveWithoutValidate().then(r=>{
    props.refreshCommercialConditionInfo&&props.refreshCommercialConditionInfo()
  })
  licenseDataInit();
}
const getBizirectionsmall = ()=>{
  return insThis.voInfo.getValue('bizDirectionSmall')
}

const initBizLicenseExpireDate = () => {
  insThis.voInfo.setValue('licenseDueDate', '2099-12-31')
}

const changeSmallDict=()=>{
  if(props.reading){return;}
  // let bizType = insThis.voInfo.getValue('bizType');
  //	01 医疗普惠 | 02 	创新普惠
  let bizDirectionBig = insThis.voInfo.getValue('bizDirectionBig');

  if('01'==bizDirectionBig){
    insThis.voInfo.setItemDict('bizDirectionSmall',()=>{
      return insThis.smallDict.filter(item => ['0101', '0102', '0103', '0104', '0105', '0106', '0107', '0108', '0109'].contains(item.code));
    });
  }
  if('02'==bizDirectionBig){
    insThis.voInfo.setItemDict('bizDirectionSmall',()=>{
      return insThis.smallDict.filter(item => ['0201', '0202', '0203', '0204', '0205', '0206'].contains(item.code));
    });
  }
  // // 医疗普惠 直租 形回  新品回
  // // 医疗卫生服务 0101  ,生活美容 0102 , 宠物诊疗 0103 , 药械制造 0104 , CXO 0105 , 检验检测 0106 , 其他 0109
  // if('01'==bizDirectionBig
  //     &&('DIRECT_LEASE_MOV_DOM'==bizType||'DIRECT_LEASE_MOV_EXT'==bizType||'DIRECT_LEASE_IMMOV'==bizType||'FORMAL_BACK_LEASE_INVOICE'==bizType||'FORMAL_BACK_LEASE_NON_INVOICE'==bizType||'BACK_OF_NEW_LEASE_MOV'==bizType)){
  //   insThis.voInfo.setItemDict('bizDirectionSmall',()=>{
  //     return insThis.smallDict.filter(item => ['0101', '0102','0103','0104','0105','0106','0109'].contains(item.code));
  //   });
  // }
  // // 医疗普惠 回租
  // if('01'==bizDirectionBig
  //     &&('BACK_LEASE_MOV'==bizType||'BACK_LEASE_IMMOV'==bizType)){
  //   insThis.voInfo.setItemDict('bizDirectionSmall',()=>{
  //     return insThis.smallDict.filter(item => ['0101'].contains(item.code));
  //   });
  // }
  // //创新普惠 直租 形回 回租 新品回
  // //  金属加工 0201、塑胶加工 0202、纺织加工 0203、电子加工 0204、印刷包装 0205；其他 0206；
  // if('02'==bizDirectionBig
  //     &&('DIRECT_LEASE_MOV_DOM'==bizType||'DIRECT_LEASE_MOV_EXT'==bizType||'DIRECT_LEASE_IMMOV'==bizType||'BACK_LEASE_MOV'==bizType||'BACK_LEASE_IMMOV'==bizType||'FORMAL_BACK_LEASE_INVOICE'==bizType||'FORMAL_BACK_LEASE_NON_INVOICE'==bizType||'BACK_OF_NEW_LEASE_MOV'==bizType)){
  //   insThis.voInfo.setItemDict('bizDirectionSmall',()=>{
  //     return insThis.smallDict.filter(item => ['0201','0202','0203','0204','0205','0206'].contains(item.code));
  //   });
  // }
}

const changeSegDict =()=>{
  if(props.reading){return;}
  _this.$rest.get(`/credit/getLessor`).then(data=>{
    insThis.voInfo.setValue('lessorName',data.data.filter(d => d.lessorId === '2')[0].lessorName)
    insThis.voInfo.setValue('lessorId',data.data.filter(d => d.lessorId === '2')[0].lessorId)
    //业务方向（小类）
    let bizDirectionSmall = insThis.voInfo.getValue('bizDirectionSmall');
    //（1）若业务方向（小类）=生活美容，该自动自动反显“生美”；
    if('0102'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['010201'].contains(item.code));
      });
    }
    //（2）若业务方向（小类）=宠物诊疗，该自动反显“宠物”；
    if('0103'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['010301'].contains(item.code));
      });
      insThis.voInfo.setValue('lessorId',data.data.filter(d => d.lessorId === '1')[0].lessorId)
      insThis.voInfo.setValue('lessorName',data.data.filter(d => d.lessorId === '1')[0].lessorName)
    }
    //（3）若业务方向（小类）=其他，该自动反显“其他”；
    if('0109'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['010901'].contains(item.code));
      });
    }
    //（4）若业务方向（小类）=医疗卫生服务，无默认值，手工选择，选项：口腔 010101、医美 010102、血透 010103、眼科 010104、康养 010105、皮肤病 010106、公立医院 010107、民营综合及其他 010108；
    if('0101'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['010101','010102','010103','010104','010105','010106','010107','010108'].contains(item.code));
      });
    }
    //（5）业务方向（小类）=药械制造 0104，无默认值，展示选项：义齿加工厂010401、中药 010402、化药 010403、原料药 010404、中间体 010405、其他 010901 ；
    if('0104'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['010401','010402','010403','010404','010405','010901'].contains(item.code));
      });
    }
    //（6）若业务方向（小类）=CXO 0105，无默认值，展示选项：CRO 010501、CDMO 010502、其他 010503；
    if('0105'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['010501','010502','010503'].contains(item.code));
      });
    }
    //（7）若业务方向（小类）=检验检测 0106，无默认值，展示选项：环境 010601、食品 010602、其他 010603
    if('0106'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['010601','010602','010603'].contains(item.code));
      });
    }
    //（8）若业务方向（小类）=医疗器械批发零售业 0107，无默认值，展示选项：口腔 010701、医美 010702、影像 010703、其他 010704 ；
    if('0107'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['010701','010702','010703','010704'].contains(item.code));
      });
    }
    //（9）若业务方向（小类）=科学仪器批发零售业，该字段默认为“科学仪器批发零售业务”；
    if('0108'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['010801'].contains(item.code));
      });
    }
    //（10）若业务方向（小类）=金属加工，业务方向（细分）=金属加工；
    if('0201'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['020101'].contains(item.code));
      });
    }
    //（11）若业务方向（小类）=塑胶加工 020201，业务方向（细分）=塑胶加工；
    if('0202'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['020201'].contains(item.code));
      });
    }
    //（12）若业务方向（小类）=纺织加工 ，业务方向（细分）=纺织加工；
    if('0203'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['020301'].contains(item.code));
      });
    }
    //（13）若业务方向（小类）=电子加工、业务方向（细分）=电子加工；
    if('0204'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['020401'].contains(item.code));
      });
    }
    //（14）若业务方向（小类）=印刷包装，业务方向（细分）=印刷包装；
    if('0205'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['020501'].contains(item.code));
      });
    }
    //（15）若业务方向（小类）=其他，业务方向（细分）=其他；
    if('0206'==bizDirectionSmall){
      insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return insThis.segDict.filter(item => ['020601'].contains(item.code));
      });
    }
  })
}

const changeSegDictValue =()=>{
  if(props.reading){return;}
  //业务方向（小类）
  let bizDirectionSmall = insThis.voInfo.getValue('bizDirectionSmall');
  //（1）若业务方向（小类）=生活美容，该自动自动反显“生美”；
  if('0102'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['010201'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation','010201');
  }
  //（2）若业务方向（小类）=宠物诊疗，该自动反显“宠物”；
  if('0103'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['010301'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation','010301');
  }
  //（3）若业务方向（小类）=其他，该自动反显“其他”；
  if('0109'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['010901'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation','010901');
  }
  //（4）若业务方向（小类）=医疗卫生服务，无默认值，手工选择，选项：口腔 30、医美 31、血透 6、眼科 7、康养 8、皮肤病 9、公立医院 10、民营综合及其他 11；
  if('0101'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['010101','010102','010103','010104','010105','010106','010107','010108'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation',null);
  }
  //（5）业务方向（小类）=药械制造 4，无默认值，展示选项：义齿加工厂12  、中药 13、化药 14、原料药 15、中间体 16、其他 34 ；
  if('0104'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['010401','010402','010403','010404','010405','010901'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation',null);
  }
  //（6）若业务方向（小类）=CXO 5，无默认值，展示选项：CRO 26、CDMO 27、其他34；
  if('0105'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['010501','010502','010503'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation',null);
  }
  //（7）若业务方向（小类）=检验检测 6，无默认值，展示选项：环境 17、食品 18、其他 34
  if('0106'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['010601','010602','010603'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation',null);
  }
  //（8）若业务方向（小类）=医疗器械批发零售业 7，无默认值，展示选项：口腔 30、医美 31、影像 19、其他 34 ；
  if('0107'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['010701','010702','010703','010704'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation',null);
  }
  //（9）若业务方向（小类）=科学仪器批发零售业，该字段默认为“科学仪器批发零售业务”；
  if('0108'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['010801'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation','010801');
  }
  //（10）若业务方向（小类）=金属加工，业务方向（细分）=金属加工；
  if('0201'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['020101'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation','020101');
  }
  //（11）若业务方向（小类）=塑胶加工 10，业务方向（细分）=塑胶加工；
  if('0202'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['020201'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation','020201');
  }
  //（12）若业务方向（小类）=纺织加工 ，业务方向（细分）=纺织加工；
  if('0203'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['020301'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation','020301');
  }
  //（13）若业务方向（小类）=电子加工、业务方向（细分）=电子加工；
  if('0204'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['020401'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation','020401');
  }
  //（14）若业务方向（小类）=印刷包装，业务方向（细分）=印刷包装；
  if('0205'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['020501'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation','020501');
  }
  //（14）若业务方向（小类）=印刷包装，业务方向（细分）=印刷包装；
  if('0206'==bizDirectionSmall){
    insThis.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return insThis.segDict.filter(item => ['020601'].contains(item.code));
    });
    insThis.voInfo.setValue('bizDirectionSegmentation','020601');
  }

}

const tempSaveBaseInfo = () => {
  state.certificateCode = '';
  state.licenseReceivedDate = '';
  state.licenseRatificationDate = '';
  state.licenseDueDate = '';
  return new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveWithoutValidate()]).then(r=>{
      props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refresh()
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}
const beforeSubmit = (successCb,failCb,param) => {
  state.certificateCode = '';
  state.licenseReceivedDate = '';
  state.licenseRatificationDate = '';
  state.licenseDueDate = '';
  return new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveData(undefined,param)]).then(r=>{
      props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refresh()
      resovle()
      successCb && successCb()
    }).catch(e=>{
      failCb && failCb()
      reject(e)
    })
  })
}

const initActualController =() =>{
  if (props.reading) return;
  if (insThis.voInfo.getValue('actualControllerId')) return;
  if (!insThis.voInfo.getValue('lesseeId')) return;
  insThis.voInfo.invoke('getActualController',{lesseeId:insThis.voInfo.getValue('lesseeId')}).then((res) => {
    if (res) {
      insThis.voInfo.setData({
        actualControllerId: res.actualControllerId,
        actualControllerName :res.actualControllerName,
        actualIdNo :res.actualIdNo,
      });
    }
  })
}

const changeInfo= (properties, values, allValues)=>{
  if(['bizDirectionSegmentation'].includes(Object.keys(values)[0])){
    let {bizType,bizDirectionBig,bizDirectionSmall,bizDirectionSegmentation} = allValues;
    if(bizType&&bizDirectionBig&&bizDirectionSmall&&bizDirectionSegmentation){
      insThis.voInfo.invoke('getDifferentiatedPricing',insThis.voInfo.getData()).then((res) => {
        if (res) {
          insThis.voInfo.setItemDict('differentiatedPricingId',res);
        }
      })
    }
  }

}

const getBizType =() =>{
  return insThis.voInfo.getValue('bizType')
}

const getProductId =() =>{
  return insThis.voInfo.getValue('productId')
}
const refresh = ()=>{
  return new Promise((resolve,reject)=>{
    _this.$rest.get(`/credit/getTBmlpProjManage/${insThis.voInfo.getValue('projNo')}`).then(data=>{
      insThis.voInfo.setValue('projAmt',data.data.projAmt)
      resolve()
    }).catch(e=>{
      reject(e)
    })
  })
}
//宠物模型上传或删除许可证之后，同步更新许可证状态字段。
const petChangeLicense = (flag) => {  
  let newValue=flag==true ? '2' : '3';
  insThis.voInfo.setValue("medicalInstitutionLicense",newValue);
}

onMounted(()=>{
  //组件挂载后，开始监听
  eventBus.on("petChangeLicense", petChangeLicense);
  _this.$rest.post('/credit/queryCreditApprovalOpinion', props.param.record,undefined,"pre").then((res)=>{
    if (res.code=='00000000') {
      if (res.data != null){
        props.setComment && props.setComment(res.data)
      }
    }
  })
})

onBeforeUnmount(()=>{
  //组件卸载之前，移除监听
   eventBus.off("petChangeLicense", petChangeLicense);
})
const _renderBaseInfo = () => {
  return (
      <Spin spinning={state.loading}>
        <DetailInfo
            dataFormId="credit-BaseInfo"
            dataReady={dataReady}
            saveMessageEnable={false}
            formReady={formReady}
            params={{projManageId  :insThis.projManageId,taskDefKey:props.param?.workflowTask?.taskDefKey}}
            reading={props.reading}
            contextPath = {'pre'}
        />
      </Spin>
  )
}

onBeforeMount(() => {
  if(!props.reading && ["manageCreditFlow3001"].contains(props.param?.workflowTask?.taskDefKey)){

    _this.$rest.get(`/credit/checkCreditAndSF/${insThis.projManageId}`,{},undefined,'pre').then(res => {
      if(res){
        if (res.data !== null && res.data !== ''){

          const parts = res.data.split("!");
          const newStr = parts.join("!\n");
          _this.$Message.error(newStr);
        }
      }
    }).catch(error => {
      // 处理异常
      _this.$Message.error('校验承租人、实控人信息发生错误:'+error.message);
      console.log('校验承租人、实控人信息发生错误:'+error);
    })
  }
  // 处理在组件卸载时需要清理或取消的逻辑，执行清理工作、取消事件监听、取消异步请求等
});


defineExpose({
  // 暴露方法供父组件调用
  tempSaveBaseInfo,
  getBizType,
  getProductId,
  setProjAmt,
  beforeSubmit,
  refresh,
  getBizirectionsmall
})
</script>
<style lang='less'>
.pickerResult{
  // position: relative;
  // padding: 12px 5px;
  // border: 1px dashed #ddd;
  // margin: 4px 0;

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
