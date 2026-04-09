<template>
  <component :is='_renderBaseInfo'></component>
  <!-- <Button onClick={addSave}>提交</Button> -->
</template>

<script lang="jsx" setup>
import {DetailInfo, MultiTablePicker,Tooltip,Icon, Spin} from "@amix/components"

import { nextTick, onMounted } from "vue";
import {eventBus} from "@amix/tools";

let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading","setComment","baseInfoFormReady","refreshProductDocumentList","bizTypeOnChange","refreshRiskExposureInfo","baseInfoDataReady","getSubRegionComponent","lessorNameOnChange","actualControllerNameOnChange","refreshCommercialConditionInfo","productIdOnChange"])

_this.projManageId  = props.param.projManageId ||  props.projManageId

const linkStyle={display: 'flex',alignItems: 'center',height: '32px'};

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

//#region 列表多选组件操作
  const multiTablePickerRef=ref({});

  //表单初始化之前,先把 multiDataPicker 的结果数据准备好,放入state.defaultSelectedRows
  const fmtDefaultRows = () => { 
    state.defaultSelectedRows=[];
    let evaluationSubjectIdStr=_this.voInfo.getValue('evaluationSubjectId');
    let evaluationSubjectIdArr=evaluationSubjectIdStr?evaluationSubjectIdStr.split(','):[];

    let evaluationSubjectStr=_this.voInfo.getValue('evaluationSubject'); 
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

    _this.voInfo.setData({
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
onMounted(()=>{
  _this.$rest.post('/credit/queryCreditApprovalOpinion', props.param.record,undefined,"pre").then((res)=>{
    if (res.code=='00000000') {
      if (res.data != null){
        props.setComment && props.setComment(res.data)
      }
    }
  })
})

//#endregion
const dataReady = (voInfo) => {
  _this.voInfo = voInfo;

  props?.baseInfoDataReady(voInfo)
  state.differentiatedPricingId = voInfo.getValue('differentiatedPricingId');
  _this.voInfo.setValue('differentiatedPricingId','')
  let bizDirectionBig = _this.voInfo.getValue('bizDirectionBig')
  props.param.pushBizDirectionBig(bizDirectionBig)
  changeSmallDict();
  changeSegDict();
  showSourceType();
  bizFormWatch();
  setBizTypeDict();
  initActualController();
  bizDirectionSegmentationOnChange(_this.voInfo.getValue('bizDirectionSegmentation'))
  if(!props.reading){
    _this.voInfo.setItemOnChange('bizDirectionSegmentation',(text)=>bizDirectionSegmentationOnChange(text))
  }
  props.lessorNameOnChange && props.lessorNameOnChange(_this.voInfo.getValue('lessorName'),_this.voInfo.getValue('lessorId'));
  props.actualControllerNameOnChange && props.actualControllerNameOnChange(_this.voInfo.getValue('actualControllerName'));
  _this.voInfo.setItemTips('projAmt', '不支持用户手工录入/修改项目总额！ 注：租金测算后，系统自动计算项目总额\n')

  if(!props.reading){
    _this.$rest.get(`/pre/projCredit/product/checkProdBizType/${_this.voInfo.getValue('productId')}`).then(res => {
      if (res) {
        _this.voInfo.setValueReadonly('bizType',true);
      }
    })
    _this.voInfo.invoke('getdepartmentName',{departmentId:_this.voInfo.getValue('departmentId')}).then((res) => {
      if (res && res ==='YL' && _this.voInfo.getValue('bizDirectionBig') !== '01'){
        _this.voInfo.setValue('bizDirectionBig','01');
        _this.voInfo.setValueReadonly('bizDirectionBig',true);
        _this.voInfo.setItemRequired('actualControllerHolding', true)
        _this.voInfo.setItemRequired('declarationApprovalMethod', true)
      } else if (res && res ==='CX'&& _this.voInfo.getValue('bizDirectionBig') !== '02') {
        _this.voInfo.setValue('bizDirectionBig','02');
        _this.voInfo.setValueReadonly('bizDirectionBig',true);
      } else if(res){
        _this.voInfo.setValueReadonly('bizDirectionBig',true);
      }
      state.loading = false;
    })
  }

  licenseDataInit();

  // “业务方向（大类）=医疗普惠” 申报通过方式、实控人是否代持，这些字段必填。
  if (_this.voInfo.getValue('bizDirectionBig') === "01") {
    _this.voInfo.setItemRequired('actualControllerHolding', true)
    _this.voInfo.setItemRequired('declarationApprovalMethod', true)
  }

}

const lessorNameOnchange = (value) => {
  props.lessorNameOnChange && props.lessorNameOnChange(value,_this.voInfo.getValue('lessorId'));
}

const differentiatedPricingIdOnchange = (value) => {
  if (value === '') return
  const dictItems = _this.voInfo.getDictItems('differentiatedPricingId');
  const filter = dictItems.filter(it=>it.code===value);
  if(filter != null && filter.length > 0 ){
    _this.voInfo.setValue('differentiatedPricingName', filter[0].name)
  }
}

const productIdOnchange = (value) => {
    debugger;
  props.productIdOnChange && props.productIdOnChange(value);
  // eventBus.emit('copyPaymentRefresh', value);
}

const formReady = (voInfo) =>{
  _this.voInfo = voInfo; 
  fmtDefaultRows();
  props.baseInfoFormReady&&props.baseInfoFormReady(voInfo)
  _this.voInfo.setItemOnChange('lessorName', (value) => lessorNameOnchange(value));
  _this.voInfo.setItemOnChange('actualControllerName', (value) => actualControllerNameOnChange(value));
  _this.voInfo.setItemOnChange('differentiatedPricingId', (value) => differentiatedPricingIdOnchange(value));
  _this.voInfo.setItemOnChange('bizType', (value) => bizTypeOnchange(value));
  _this.voInfo.setItemOnChange('bizDirectionSmall', bizDirectionSmallOnchange);
  _this.voInfo.setItemOnChange('projSource', (value)=>{showSourceType()});
  _this.voInfo.setItemOnChange('productId', (value) => productIdOnchange(value));
  _this.voInfo.setItemOnChange('medicalInstitutionLicense', (value)=>{
    licenseDataInit();
  });
  _this.voInfo.setItemOnChange('bizDirectionBig',bizDirectionBigOnChange);

  _this.voInfo.setItemTemplate('lesseeName', (text, record, i) => {
    return <a onClick={() => toDetail(record,props.reading)}>{text}</a>;
  })

  if(!props.reading){
    _this.voInfo.addValidate('afterToday', (value, object) => {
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

    _this.voInfo.addValidate('beforeToday', (value, object) => {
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


  if(!props.reading){
    //9月11日 修改为不可变更金融产品
    //9月13日 又改成可变更金融产品, 变更时要加校验
    _this.voInfo.setItemSuffix('productName', () => {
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
            _this.$rest.post(`/credit/checkProjContract/${_this.voInfo.getValue('projNo')}`)
                .then(res => {
                  if (!res) {
                    _this.$Message.error('存在已起租的合同，不可变更金融产品')
                    return;
                  } else {
                    if(row) {
                      _this.$rest.get(`/pre/projCredit/product/checkProdCopy/${_this.projManageId}/${row.productCode}/${_this.voInfo.getValue('bizType')}`).then(res => {
                        if (res && res.code === '00000000') {
                          _this.voInfo.setData({
                            productId: row.productCode,
                            productName: row.productName
                          });
                          _this.$rest.get(`/pre/projCredit/cust/updateCopyProjProductDocumentList/${_this.projManageId}/${row.productCode}/${row.productName}`)
                              .then(res => {
                                if (res && res.code === '00000000') {
                                  props.refreshProductDocumentList && props.refreshProductDocumentList()
                                  props.getSubRegionComponent && props.getSubRegionComponent('RiskInfoMainPage') && props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refreshRiskModelInfo()
                                }
                              }).catch(error => {
                            // 处理异常
                            console.log('更新金融产品信息发生错误:' + error);
                          })
                        } else {
                          _this.$Message.error(res.msg);
                        }
                      })

                    }
                  }
                })
          }}
        /></>
      );
    }); 
    // _this.voInfo.setItemText('productName',()=>{
    //   return (<><Button onClick={clearProduct}>{'清除'}</Button> </>)
    // })
    
    _this.voInfo.setItemSuffix('actualControllerName', () => {
      return (
        <DataTablePicker
          dataFormId="cust-custAll_Picker_ActualController"
          params={{}}
          selectionType={"single"}
          pageSize={10}
          contextPath="cust"
          openAdSearch={true}
          title = '请选择实控人'
          onOk={(e, row) => {
            if(row){
              _this.$rest.get(`/pre/projCredit/cust/updateCopyRoleProjProductDocumentList/${_this.projManageId}/${_this.voInfo.getData().productId}/${_this.voInfo.getData().actualControllerId}/${_this.voInfo.getData().actualControllerName}/${"Control"}/${'1'}`)
                  .then(res => {
                    if (res && res.code === '00000000') {
                      props.refreshProductDocumentList&&props.refreshProductDocumentList()
                    }
                  }).catch(error => {
                // 处理异常
                console.log('删除实际控制人信息发生错误:'+error);
              })
              _this.voInfo.setData({
                actualControllerId: row.id,
                actualControllerName :row.custName,
                actualIdNo :row.custCertificateNo,
              });
              _this.$rest.get(`/pre/projCredit/cust/updateCopyRoleProjProductDocumentList/${_this.projManageId}/${_this.voInfo.getData().productId}/${row.id}/${row.custName}/${'Control'}/${'0'}`)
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
   _this.voInfo.setItemTemplate('evaluationSubject',(text,record,index)=>{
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

  initBizCat();

  _this.voInfo.setItemLabelSuffix('differentiatedPricingId',<Tooltip title={'请先录入业务方向（大类）、业务方向（小类）、业务方向（细分），再选择【差异化定价】！'} placement={'right'}>
    <Icon type='gy-question' style={{fontSize:'18px',color:'blue',verticalAlign:'middle',cursor:'default',marginLeft:'4px',color:'#C5C5C5'}} />
  </Tooltip>)
}

const toDetail = (record,readOnly)=> {
  _this.$flexTabs.open('客户详情','Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    id :_this.voInfo.getValue('lesseeId'),
    authCheck: true,
    readOnly
  })
}

const clearProduct = ()=>{
    _this.voInfo.setValue('productId',null);
    _this.voInfo.setValue('productName',null);
  }

const setBizTypeDict = ()=>{
  if(props.reading){return;}
  let bizType = _this.voInfo.getValue('bizType');
  let showSupply = ['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(bizType);
  let bizTypeDict = _this.voInfo.getDictItems('bizType');
  if(showSupply){
    _this.voInfo.setItemDict('bizType',()=>{
      return bizTypeDict.filter(item => ['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].contains(item.code));
    })
  }else{
    _this.voInfo.setItemDict('bizType',()=>{
      return bizTypeDict.filter(item => ['BACK_LEASE_MOV','BACK_LEASE_IMMOV','BACK_OF_NEW_LEASE_MOV'].contains(item.code));
    })
  }
}

const disabledDate1 = (current) => {
  return current && current <= dayjs().endOf("day").subtract(1, "day");
};

const disabledDate = (current) => {
  return current && current > dayjs().endOf("day").subtract(0, "day");
};

const showSourceType =() =>{
  //项目来源=线上推荐时，展示该字段；
  let projSource = _this.voInfo.getValue('projSource');
  if('1'==projSource){
    _this.voInfo.setItemVisible('projSourceType',true);
    _this.voInfo.setItemVisible('projSourceName',true);
    _this.voInfo.setItemRequired('projSourceType',true);
    _this.voInfo.setItemRequired('projSourceName',true);
  }else{
    _this.voInfo.setItemVisible('projSourceType',false);
    _this.voInfo.setItemVisible('projSourceName',false);
    _this.voInfo.setItemRequired('projSourceType',false);
    _this.voInfo.setItemRequired('projSourceName',false);
    if(props.reading){return;}
    _this.voInfo.setValue('projSourceType',null);
    _this.voInfo.setValue('projSourceName',null);
  }
}

//业务方向
const initBizCat = ()=>{
  //业务方向（大类）
  let bizDirectionBig = _this.voInfo.getValue('bizDirectionBig');
  //业务方向（小类）
  let bizDirectionSmall = _this.voInfo.getValue('bizDirectionSmall');
  //业务方向细分
  let bizDirectionSegmentation = _this.voInfo.getValue('bizDirectionSegmentation');

  let bigDict = _this.voInfo.getDictItems('bizDirectionBig');
  _this.voInfo.setItemDict('bizDirectionBig',()=>{
    return bigDict.filter(item => ['01', '02'].contains(item.code));
  })
  let smallDict = _this.voInfo.getDictItems('bizDirectionSmall');
  _this.smallDict = smallDict;
  let segDict = _this.voInfo.getDictItems('bizDirectionSegmentation');
  _this.segDict = segDict;
}


const setProjAmt = (value) => {
  // _this.voInfo.setValue('projAmt',value);
}


const bizTypeOnchange = (value) => {
  props.bizTypeOnChange && props.bizTypeOnChange(value);
  if(props.reading){return;}
  _this.voInfo.setValue('bizDirectionSmall',null);
  _this.voInfo.setValue('bizDirectionSegmentation',null);
  changeSmallDict();
  bizFormWatch();
}
const bizFormWatch = ()=>{
  let bizType= _this.voInfo.getValue('bizType');
  if(props.reading){return;}
  if(!bizType){
    _this.voInfo.setValue('bizForm',null);
  }else{
    let isDirect = (bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(bizType)
    _this.voInfo.setValue('bizForm',isDirect?'1':'2');
  }
}

const bizDirectionBigOnChange = ()=>{
  let bizDirectionBig = _this.voInfo.getValue('bizDirectionBig');
  props.param.pushBizDirectionBig(bizDirectionBig);
  changeSmallDict();
  licenseDataInit();
  if(props.reading){return;}
  _this.voInfo.setValue('bizDirectionSmall',null);
  _this.voInfo.setValue('bizDirectionSegmentation',null);
  
}

const bizDirectionSmallOnchange = (value)=>{
  licenseDataInit();
  if(props.reading){return;}
  _this.voInfo.setValue('bizDirectionSegmentation',null);
  changeSegDict();
  changeSegDictValue();
  _this.voInfo.saveWithoutValidate().then(r=>{
    console.log(r);
    props.refreshCommercialConditionInfo&&props.refreshCommercialConditionInfo()
  })
}
const getBizirectionsmall = ()=>{
  return _this.voInfo.getValue('bizDirectionSmall')
}

const initBizLicenseExpireDate = () => {
  _this.voInfo.setValue('licenseDueDate', '2099-12-31')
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
    if(((taskDefKey==="ManageCreditModify1011"&&!finishTime) || (taskDefKey==="ManageCreditModify2011"&&!finishTime) || (taskDefKey==="ManageCreditModify3011"&&!finishTime))
        && (props.param.workflowTask?.assignee === _this.$cache.getUser().id || props.param.workflowTask?.owner === _this.$cache.getUser().id)){//信审节点
      if (_this.voInfo.getValue("bizDirectionBig") === "01") {
        _this.voInfo.setItemVisible('medicalInstitutionLicense',true);
        _this.voInfo.setItemTemplate('medicalInstitutionLicense',(text)=>{
          return <div style={{width:'100%'}}> <RadioBox style={{width:'100%'}}
                                                      options={_this.voInfo.getDictItems('medicalInstitutionLicense')}
                                                      value={text}
                                                      onChange={value=>_this.voInfo.setValue('medicalInstitutionLicense',value)}/></div>
        })


        if (_this.voInfo.getValue("medicalInstitutionLicense") === "2") {
          if (state.certificateCode || state.licenseReceivedDate || state.licenseRatificationDate || state.licenseDueDate) {
            _this.voInfo.setValue('certificateCode',state.certificateCode);
            _this.voInfo.setValue('licenseReceivedDate',state.licenseReceivedDate);
            _this.voInfo.setValue('licenseRatificationDate',state.licenseRatificationDate);
            _this.voInfo.setValue('licenseDueDate',state.licenseDueDate);

            _this.voInfo.setItemVisible('certificateCode',true);
            _this.voInfo.setItemVisible('licenseReceivedDate',true);
            _this.voInfo.setItemVisible('licenseRatificationDate',true);
            _this.voInfo.setItemVisible('licenseDueDate',true);

            if (_this.voInfo.getValue("bizDirectionSmall") !== "0103") {
              _this.voInfo.setItemRequired('certificateCode',true);
              _this.voInfo.setItemRequired('licenseReceivedDate',true);
              _this.voInfo.setItemRequired('licenseRatificationDate',true);
              _this.voInfo.setItemRequired('licenseDueDate',true);
            } else {
              _this.voInfo.setItemRequired('certificateCode',false);
              _this.voInfo.setItemRequired('licenseReceivedDate',false);
              _this.voInfo.setItemRequired('licenseRatificationDate',false);
              _this.voInfo.setItemRequired('licenseDueDate',false);
              nextTick(()=>{
                _this.voInfo.validateItem('certificateCode');
                _this.voInfo.validateItem('licenseReceivedDate');
                _this.voInfo.validateItem('licenseRatificationDate');
                _this.voInfo.validateItem('licenseDueDate');
              })
            }
          } else {
            _this.voInfo.invoke('getCustlicenseDataForDBOrFirest',{projManageId:_this.projManageId,lesseeId:_this.voInfo.getValue('lesseeId')}).then((res) => {
              const date = new Date();
              const fullYear = date.getFullYear();
              const month = date.getMonth();
              const day = date.getDate();

              if (res && res.certificateCode && new Date(res.licenseDueDate.split(' ')[0]) > new Date(fullYear+'-'+month+'-'+day)) {
                if(res.certificateCode){
                  _this.voInfo.setValue('certificateCode',res.certificateCode)
                }
                if(res.licenseReceivedDate){
                  _this.voInfo.setValue('licenseReceivedDate',res.licenseReceivedDate)
                }
                if(res.licenseRatificationDate){
                  _this.voInfo.setValue('licenseRatificationDate',res.licenseRatificationDate)
                }
                if(res.licenseDueDate){
                  _this.voInfo.setValue('licenseDueDate',res.licenseDueDate)
                }
                _this.voInfo.setItemVisible('certificateCode',true);
                _this.voInfo.setItemVisible('licenseReceivedDate',true);
                _this.voInfo.setItemVisible('licenseRatificationDate',true);
                _this.voInfo.setItemVisible('licenseDueDate',true);

                if (_this.voInfo.getValue("bizDirectionSmall") !== "0103") {
                  _this.voInfo.setItemRequired('certificateCode',true);
                  _this.voInfo.setItemRequired('licenseReceivedDate',true);
                  _this.voInfo.setItemRequired('licenseRatificationDate',true);
                  _this.voInfo.setItemRequired('licenseDueDate',true);
                } else {
                  _this.voInfo.setItemRequired('certificateCode',false);
                  _this.voInfo.setItemRequired('licenseReceivedDate',false);
                  _this.voInfo.setItemRequired('licenseRatificationDate',false);
                  _this.voInfo.setItemRequired('licenseDueDate',false);
                  nextTick(()=>{
                    _this.voInfo.validateItem('certificateCode');
                    _this.voInfo.validateItem('licenseReceivedDate');
                    _this.voInfo.validateItem('licenseRatificationDate');
                    _this.voInfo.validateItem('licenseDueDate');
                  })
                }
              } else {
                _this.voInfo.setItemVisible('certificateCode',true);
                _this.voInfo.setItemVisible('licenseReceivedDate',true);
                _this.voInfo.setItemVisible('licenseRatificationDate',true);
                _this.voInfo.setItemVisible('licenseDueDate',true);

                if (_this.voInfo.getValue("bizDirectionSmall") !== "0103") {
                  _this.voInfo.setItemRequired('certificateCode',true);
                  _this.voInfo.setItemRequired('licenseReceivedDate',true);
                  _this.voInfo.setItemRequired('licenseRatificationDate',true);
                  _this.voInfo.setItemRequired('licenseDueDate',true);
                } else {
                  _this.voInfo.setItemRequired('certificateCode',false);
                  _this.voInfo.setItemRequired('licenseReceivedDate',false);
                  _this.voInfo.setItemRequired('licenseRatificationDate',false);
                  _this.voInfo.setItemRequired('licenseDueDate',false);
                  nextTick(()=>{
                    _this.voInfo.validateItem('certificateCode');
                    _this.voInfo.validateItem('licenseReceivedDate');
                    _this.voInfo.validateItem('licenseRatificationDate');
                    _this.voInfo.validateItem('licenseDueDate');
                  })
                }
              }
            })
          }
        } else {
          state.certificateCode = _this.voInfo.getValue('certificateCode')
          state.licenseReceivedDate = _this.voInfo.getValue('licenseReceivedDate')
          state.licenseRatificationDate = _this.voInfo.getValue('licenseRatificationDate')
          state.licenseDueDate = _this.voInfo.getValue('licenseDueDate')

          _this.voInfo.setValue('certificateCode',null);
          _this.voInfo.setValue('licenseReceivedDate',null);
          _this.voInfo.setValue('licenseRatificationDate',null);
          _this.voInfo.setValue('licenseDueDate',null);

          _this.voInfo.setItemVisible('certificateCode',false);
          _this.voInfo.setItemVisible('licenseReceivedDate',false);
          _this.voInfo.setItemVisible('licenseRatificationDate',false);
          _this.voInfo.setItemVisible('licenseDueDate',false);

          _this.voInfo.setItemRequired('certificateCode',false);
          _this.voInfo.setItemRequired('licenseReceivedDate',false);
          _this.voInfo.setItemRequired('licenseRatificationDate',false);
          _this.voInfo.setItemRequired('licenseDueDate',false);
        }
      } else {
        _this.voInfo.setItemVisible('medicalInstitutionLicense',false);
        _this.voInfo.setItemVisible('certificateCode',false);
        _this.voInfo.setItemVisible('licenseReceivedDate',false);
        _this.voInfo.setItemVisible('licenseRatificationDate',false);
        _this.voInfo.setItemVisible('licenseDueDate',false);

        _this.voInfo.setItemRequired('certificateCode',false);
        _this.voInfo.setItemRequired('licenseReceivedDate',false);
        _this.voInfo.setItemRequired('licenseRatificationDate',false);
        _this.voInfo.setItemRequired('licenseDueDate',false);
      }
    } else {//其他只读
      if (_this.voInfo.getValue("bizDirectionBig") === "01") {
        _this.voInfo.setItemVisible('medicalInstitutionLicense',true);
        if (_this.voInfo.getValue("medicalInstitutionLicense") === "2") {
          _this.voInfo.setItemVisible('certificateCode',true);
          _this.voInfo.setItemVisible('licenseReceivedDate',true);
          _this.voInfo.setItemVisible('licenseRatificationDate',true);
          _this.voInfo.setItemVisible('licenseDueDate',true);

          if (_this.voInfo.getValue("bizDirectionSmall") !== "0103") {
            _this.voInfo.setItemRequired('certificateCode',true);
            _this.voInfo.setItemRequired('licenseReceivedDate',true);
            _this.voInfo.setItemRequired('licenseRatificationDate',true);
            _this.voInfo.setItemRequired('licenseDueDate',true);
          } else {
            _this.voInfo.setItemRequired('certificateCode',false);
            _this.voInfo.setItemRequired('licenseReceivedDate',false);
            _this.voInfo.setItemRequired('licenseRatificationDate',false);
            _this.voInfo.setItemRequired('licenseDueDate',false);
            nextTick(()=>{
              _this.voInfo.validateItem('certificateCode');
              _this.voInfo.validateItem('licenseReceivedDate');
              _this.voInfo.validateItem('licenseRatificationDate');
              _this.voInfo.validateItem('licenseDueDate');
            })
          }
        } else {
          _this.voInfo.setItemVisible('certificateCode',false);
          _this.voInfo.setItemVisible('licenseReceivedDate',false);
          _this.voInfo.setItemVisible('licenseRatificationDate',false);
          _this.voInfo.setItemVisible('licenseDueDate',false);

          _this.voInfo.setItemRequired('certificateCode',false);
          _this.voInfo.setItemRequired('licenseReceivedDate',false);
          _this.voInfo.setItemRequired('licenseRatificationDate',false);
          _this.voInfo.setItemRequired('licenseDueDate',false);
        }
      } else {
        _this.voInfo.setItemVisible('medicalInstitutionLicense',false);
        _this.voInfo.setItemVisible('certificateCode',false);
        _this.voInfo.setItemVisible('licenseReceivedDate',false);
        _this.voInfo.setItemVisible('licenseRatificationDate',false);
        _this.voInfo.setItemVisible('licenseDueDate',false);

        _this.voInfo.setItemRequired('medicalInstitutionLicense',false);
        _this.voInfo.setItemRequired('certificateCode',false);
        _this.voInfo.setItemRequired('licenseReceivedDate',false);
        _this.voInfo.setItemRequired('licenseRatificationDate',false);
        _this.voInfo.setItemRequired('licenseDueDate',false);
      }
    }
  } else if (!props.reading) { // 发起节点
    if (_this.voInfo.getValue("bizDirectionBig") === "01") {
      _this.voInfo.setItemVisible('medicalInstitutionLicense',true);
      if (!_this.voInfo.getValue("medicalInstitutionLicense")) {
        _this.voInfo.invoke('getCustlicenseData',{lesseeId:_this.voInfo.getValue('lesseeId')}).then((res) => {
          const date = new Date();
          const fullYear = date.getFullYear();
          const month = date.getMonth();
          const day = date.getDate();

          if (res && res.certificateCode && new Date(res.licenseDueDate.split(' ')[0]) > new Date(fullYear+'-'+month+'-'+day)) {
            if(res.certificateCode){
              _this.voInfo.setValue('certificateCode',res.certificateCode)
            }
            if(res.licenseReceivedDate){
              _this.voInfo.setValue('licenseReceivedDate',res.licenseReceivedDate)
            }
            if(res.licenseRatificationDate){
              _this.voInfo.setValue('licenseRatificationDate',res.licenseRatificationDate)
            }
            if(res.licenseDueDate){
              _this.voInfo.setValue('licenseDueDate',res.licenseDueDate)
            }
            if(!_this.voInfo.getValue('medicalInstitutionLicense')){
              _this.voInfo.setData({
                medicalInstitutionLicense: '2'
              });
            }

            _this.voInfo.setItemVisible('certificateCode',true);
            _this.voInfo.setItemVisible('licenseReceivedDate',true);
            _this.voInfo.setItemVisible('licenseRatificationDate',true);
            _this.voInfo.setItemVisible('licenseDueDate',true);

            if (_this.voInfo.getValue("bizDirectionSmall") !== "0103") {
              _this.voInfo.setItemRequired('certificateCode',true);
              _this.voInfo.setItemRequired('licenseReceivedDate',true);
              _this.voInfo.setItemRequired('licenseRatificationDate',true);
              _this.voInfo.setItemRequired('licenseDueDate',true);
            } else {
              _this.voInfo.setItemRequired('certificateCode',false);
              _this.voInfo.setItemRequired('licenseReceivedDate',false);
              _this.voInfo.setItemRequired('licenseRatificationDate',false);
              _this.voInfo.setItemRequired('licenseDueDate',false);
              nextTick(()=>{
                _this.voInfo.validateItem('certificateCode');
                _this.voInfo.validateItem('licenseReceivedDate');
                _this.voInfo.validateItem('licenseRatificationDate');
                _this.voInfo.validateItem('licenseDueDate');
              })
            }

            _this.voInfo.setItemNotes('licenseDueDate', () => {
              return <a style={linkStyle} onClick={initBizLicenseExpireDate}>长期有效</a>
            });
          } else {
            _this.voInfo.setValue('medicalInstitutionLicense','3');
            _this.voInfo.setItemVisible('certificateCode',false);
            _this.voInfo.setItemVisible('licenseReceivedDate',false);
            _this.voInfo.setItemVisible('licenseRatificationDate',false);
            _this.voInfo.setItemVisible('licenseDueDate',false);

            _this.voInfo.setItemRequired('certificateCode',false);
            _this.voInfo.setItemRequired('licenseReceivedDate',false);
            _this.voInfo.setItemRequired('licenseRatificationDate',false);
            _this.voInfo.setItemRequired('licenseDueDate',false);
          }
        })
      } else if (_this.voInfo.getValue("medicalInstitutionLicense") === "2") {
        _this.voInfo.setItemVisible('certificateCode',true);
        _this.voInfo.setItemVisible('licenseReceivedDate',true);
        _this.voInfo.setItemVisible('licenseRatificationDate',true);
        _this.voInfo.setItemVisible('licenseDueDate',true);

        _this.voInfo.setItemNotes('licenseDueDate', () => {
          return <a style={linkStyle} onClick={initBizLicenseExpireDate}>长期有效</a>
        });

        if (state.certificateCode || state.licenseReceivedDate || state.licenseRatificationDate || state.licenseDueDate) {
          _this.voInfo.setValue('certificateCode',state.certificateCode);
          _this.voInfo.setValue('licenseReceivedDate',state.licenseReceivedDate);
          _this.voInfo.setValue('licenseRatificationDate',state.licenseRatificationDate);
          _this.voInfo.setValue('licenseDueDate',state.licenseDueDate);

          if (_this.voInfo.getValue("bizDirectionSmall") !== "0103") {
            _this.voInfo.setItemRequired('certificateCode',true);
            _this.voInfo.setItemRequired('licenseReceivedDate',true);
            _this.voInfo.setItemRequired('licenseRatificationDate',true);
            _this.voInfo.setItemRequired('licenseDueDate',true);
          } else {
            _this.voInfo.setItemRequired('certificateCode',false);
            _this.voInfo.setItemRequired('licenseReceivedDate',false);
            _this.voInfo.setItemRequired('licenseRatificationDate',false);
            _this.voInfo.setItemRequired('licenseDueDate',false);
            nextTick(()=>{
              _this.voInfo.validateItem('certificateCode');
              _this.voInfo.validateItem('licenseReceivedDate');
              _this.voInfo.validateItem('licenseRatificationDate');
              _this.voInfo.validateItem('licenseDueDate');
            })
          }
        } else {
          _this.voInfo.invoke('getCustlicenseDataForDB',{projManageId:_this.projManageId,lesseeId:_this.voInfo.getValue('lesseeId')}).then((res) => {
            const date = new Date();
            const fullYear = date.getFullYear();
            const month = date.getMonth();
            const day = date.getDate();

            if (res && res.certificateCode && new Date(res.licenseDueDate.split(' ')[0]) > new Date(fullYear+'-'+month+'-'+day)) {
              if(res.certificateCode){
                _this.voInfo.setValue('certificateCode',res.certificateCode)
              }
              if(res.licenseReceivedDate){
                _this.voInfo.setValue('licenseReceivedDate',res.licenseReceivedDate)
              }
              if(res.licenseRatificationDate){
                _this.voInfo.setValue('licenseRatificationDate',res.licenseRatificationDate)
              }
              if(res.licenseDueDate){
                _this.voInfo.setValue('licenseDueDate',res.licenseDueDate)
              }
              _this.voInfo.setItemVisible('certificateCode',true);
              _this.voInfo.setItemVisible('licenseReceivedDate',true);
              _this.voInfo.setItemVisible('licenseRatificationDate',true);
              _this.voInfo.setItemVisible('licenseDueDate',true);

              if (_this.voInfo.getValue("bizDirectionSmall") !== "0103") {
                _this.voInfo.setItemRequired('certificateCode',true);
                _this.voInfo.setItemRequired('licenseReceivedDate',true);
                _this.voInfo.setItemRequired('licenseRatificationDate',true);
                _this.voInfo.setItemRequired('licenseDueDate',true);
              } else {
                _this.voInfo.setItemRequired('certificateCode',false);
                _this.voInfo.setItemRequired('licenseReceivedDate',false);
                _this.voInfo.setItemRequired('licenseRatificationDate',false);
                _this.voInfo.setItemRequired('licenseDueDate',false);
                nextTick(()=>{
                  _this.voInfo.validateItem('certificateCode');
                  _this.voInfo.validateItem('licenseReceivedDate');
                  _this.voInfo.validateItem('licenseRatificationDate');
                  _this.voInfo.validateItem('licenseDueDate');
                })
              }
            } else {
              _this.voInfo.setItemVisible('certificateCode',true);
              _this.voInfo.setItemVisible('licenseReceivedDate',true);
              _this.voInfo.setItemVisible('licenseRatificationDate',true);
              _this.voInfo.setItemVisible('licenseDueDate',true);

              if (_this.voInfo.getValue("bizDirectionSmall") !== "0103") {
                _this.voInfo.setItemRequired('certificateCode',true);
                _this.voInfo.setItemRequired('licenseReceivedDate',true);
                _this.voInfo.setItemRequired('licenseRatificationDate',true);
                _this.voInfo.setItemRequired('licenseDueDate',true);
              } else {
                _this.voInfo.setItemRequired('certificateCode',false);
                _this.voInfo.setItemRequired('licenseReceivedDate',false);
                _this.voInfo.setItemRequired('licenseRatificationDate',false);
                _this.voInfo.setItemRequired('licenseDueDate',false);
                nextTick(()=>{
                  _this.voInfo.validateItem('certificateCode');
                  _this.voInfo.validateItem('licenseReceivedDate');
                  _this.voInfo.validateItem('licenseRatificationDate');
                  _this.voInfo.validateItem('licenseDueDate');
                })
              }
            }
          })
        }
      } else {
        state.certificateCode = _this.voInfo.getValue('certificateCode')?_this.voInfo.getValue('certificateCode'):state.certificateCode
        state.licenseReceivedDate = _this.voInfo.getValue('licenseReceivedDate')?_this.voInfo.getValue('licenseReceivedDate'):state.licenseReceivedDate
        state.licenseRatificationDate = _this.voInfo.getValue('licenseRatificationDate')?_this.voInfo.getValue('licenseRatificationDate'):state.licenseRatificationDate
        state.licenseDueDate = _this.voInfo.getValue('licenseDueDate')?_this.voInfo.getValue('licenseDueDate'):state.licenseDueDate

        _this.voInfo.setValue('certificateCode',null);
        _this.voInfo.setValue('licenseReceivedDate',null);
        _this.voInfo.setValue('licenseRatificationDate',null);
        _this.voInfo.setValue('licenseDueDate',null);

        _this.voInfo.setItemVisible('certificateCode',false);
        _this.voInfo.setItemVisible('licenseReceivedDate',false);
        _this.voInfo.setItemVisible('licenseRatificationDate',false);
        _this.voInfo.setItemVisible('licenseDueDate',false);

        _this.voInfo.setItemRequired('certificateCode',false);
        _this.voInfo.setItemRequired('licenseReceivedDate',false);
        _this.voInfo.setItemRequired('licenseRatificationDate',false);
        _this.voInfo.setItemRequired('licenseDueDate',false);
      }
    } else {
      if (!_this.voInfo.getValue('medicalInstitutionLicense'))
        _this.voInfo.setValue('medicalInstitutionLicense','1');
      _this.voInfo.setValue('certificateCode',null);
      _this.voInfo.setValue('licenseReceivedDate',null);
      _this.voInfo.setValue('licenseRatificationDate',null);
      _this.voInfo.setValue('licenseDueDate',null);

      _this.voInfo.setItemVisible('medicalInstitutionLicense',false);
      _this.voInfo.setItemVisible('certificateCode',false);
      _this.voInfo.setItemVisible('licenseReceivedDate',false);
      _this.voInfo.setItemVisible('licenseRatificationDate',false);
      _this.voInfo.setItemVisible('licenseDueDate',false);

      _this.voInfo.setItemRequired('medicalInstitutionLicense',false);
      _this.voInfo.setItemRequired('certificateCode',false);
      _this.voInfo.setItemRequired('licenseReceivedDate',false);
      _this.voInfo.setItemRequired('licenseRatificationDate',false);
      _this.voInfo.setItemRequired('licenseDueDate',false);
    }
  }
}

const changeSmallDict=()=>{
  if(props.reading){return;}
  // let bizType = _this.voInfo.getValue('bizType');
  //	01 医疗普惠 | 02 创新普惠
  let bizDirectionBig = _this.voInfo.getValue('bizDirectionBig');

  if('01'==bizDirectionBig){
    _this.voInfo.setItemDict('bizDirectionSmall',()=>{
      return _this.smallDict.filter(item => ['0101', '0102', '0103', '0104', '0105', '0106', '0107', '0108', '0109'].contains(item.code));
    });
  }
  if('02'==bizDirectionBig){
    _this.voInfo.setItemDict('bizDirectionSmall',()=>{
      return _this.smallDict.filter(item => ['0201', '0202', '0203', '0204', '0205', '0206'].contains(item.code));
    });
  }
  // // 医疗普惠 直租 形回  新品回
  // // 医疗卫生服务 0101  ,生活美容 0102 , 宠物诊疗 0103 , 药械制造 0104 , CXO 0105 , 检验检测 0106 , 其他 0109
  // if('01'==bizDirectionBig
  //   &&('DIRECT_LEASE_MOV_DOM'==bizType||'DIRECT_LEASE_MOV_EXT'==bizType||'DIRECT_LEASE_IMMOV'==bizType||'FORMAL_BACK_LEASE_INVOICE'==bizType||'FORMAL_BACK_LEASE_NON_INVOICE'==bizType||'BACK_OF_NEW_LEASE_MOV'==bizType)){
  //   _this.voInfo.setItemDict('bizDirectionSmall',()=>{
  //       return _this.smallDict.filter(item => ['0101', '0102','0103','0104','0105','0106','0109'].contains(item.code));
  //   });
  // }
  // // 医疗普惠 回租
  // if('01'==bizDirectionBig
  //   &&('BACK_LEASE_MOV'==bizType||'BACK_LEASE_IMMOV'==bizType)){
  //   _this.voInfo.setItemDict('bizDirectionSmall',()=>{
  //       return _this.smallDict.filter(item => ['0101'].contains(item.code));
  //   });
  // }
  // //创新普惠 直租 形回 回租 新品回
  // //  金属加工 0201、塑胶加工 0202、纺织加工 0203、电子加工 0204、印刷包装 0205；其他 0206；
  // if('02'==bizDirectionBig
  //   &&('DIRECT_LEASE_MOV_DOM'==bizType||'DIRECT_LEASE_MOV_EXT'==bizType||'DIRECT_LEASE_IMMOV'==bizType||'BACK_LEASE_MOV'==bizType||'BACK_LEASE_IMMOV'==bizType||'FORMAL_BACK_LEASE_INVOICE'==bizType||'FORMAL_BACK_LEASE_NON_INVOICE'==bizType||'BACK_OF_NEW_LEASE_MOV'==bizType)){
  //   _this.voInfo.setItemDict('bizDirectionSmall',()=>{
  //       return _this.smallDict.filter(item => ['0201','0202','0203','0204','0205','0206'].contains(item.code));
  //   });
  // }
}

const actualControllerNameOnChange = (value) => {
  props.actualControllerNameOnChange && props.actualControllerNameOnChange(value);
}

const changeSegDict =()=>{
  if(props.reading){return;}
  _this.$rest.get(`/credit/getLessor`).then(data=>{
    _this.voInfo.setValue('lessorName',data.data.filter(d => d.lessorId === '2')[0].lessorName)
    _this.voInfo.setValue('lessorId',data.data.filter(d => d.lessorId === '2')[0].lessorId)
    //业务方向（小类）
    let bizDirectionSmall = _this.voInfo.getValue('bizDirectionSmall');
    //（1）若业务方向（小类）=生活美容，该自动自动反显“生美”；
    if('0102'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010201'].contains(item.code));
      });
    }
    //（2）若业务方向（小类）=宠物诊疗，该自动反显“宠物”；
    if('0103'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010301'].contains(item.code));
      });
      _this.voInfo.setValue('lessorId',data.data.filter(d => d.lessorId === '1')[0].lessorId)
      _this.voInfo.setValue('lessorName',data.data.filter(d => d.lessorId === '1')[0].lessorName)
    }
    //（3）若业务方向（小类）=其他，该自动反显“其他”；
    if('0109'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010901'].contains(item.code));
      });
    }
    //（4）若业务方向（小类）=医疗卫生服务，无默认值，手工选择，选项：口腔 010101、医美 010102、血透 010103、眼科 010104、康养 010105、皮肤病 010106、公立医院 010107、民营综合及其他 010108；
    if('0101'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010101','010102','010103','010104','010105','010106','010107','010108'].contains(item.code));
      });
    }
    //（5）业务方向（小类）=药械制造 0104，无默认值，展示选项：义齿加工厂010401、中药 010402、化药 010403、原料药 010404、中间体 010405、其他 010901 ；
    if('0104'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010401','010402','010403','010404','010405','010901'].contains(item.code));
      });
    }
    //（6）若业务方向（小类）=CXO 0105，无默认值，展示选项：CRO 010501、CDMO 010502、其他 010503；
    if('0105'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010501','010502','010503'].contains(item.code));
      });
    }
    //（7）若业务方向（小类）=检验检测 0106，无默认值，展示选项：环境 010601、食品 010602、其他 010603
    if('0106'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010601','010602','010603'].contains(item.code));
      });
    }
    //（8）若业务方向（小类）=医疗器械批发零售业 0107，无默认值，展示选项：口腔 010701、医美 010702、影像 010703、其他 010704 ；
    if('0107'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010701','010702','010703','010704'].contains(item.code));
      });
    }
    //（9）若业务方向（小类）=科学仪器批发零售业，该字段默认为“科学仪器批发零售业务”；
    if('0108'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010801'].contains(item.code));
      });
    }
    //（10）若业务方向（小类）=金属加工，业务方向（细分）=金属加工；
    if('0201'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020101'].contains(item.code));
      });
    }
    //（11）若业务方向（小类）=塑胶加工 020201，业务方向（细分）=塑胶加工；
    if('0202'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020201'].contains(item.code));
      });
    }
    //（12）若业务方向（小类）=纺织加工 ，业务方向（细分）=纺织加工；
    if('0203'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020301'].contains(item.code));
      });
    }
    //（13）若业务方向（小类）=电子加工、业务方向（细分）=电子加工；
    if('0204'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020401'].contains(item.code));
      });
    }
    //（14）若业务方向（小类）=印刷包装，业务方向（细分）=印刷包装；
    if('0205'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020501'].contains(item.code));
      });
    }
    //（15）若业务方向（小类）=其他，业务方向（细分）=其他；
    if('0206'==bizDirectionSmall){
      _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020601'].contains(item.code));
      });
    }
  })
}

const changeSegDictValue =()=>{
  if(props.reading){return;}
  //业务方向（小类）
  let bizDirectionSmall = _this.voInfo.getValue('bizDirectionSmall');
  //（1）若业务方向（小类）=生活美容，该自动自动反显“生美”；
  if('0102'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010201'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation','010201');
  }
  //（2）若业务方向（小类）=宠物诊疗，该自动反显“宠物”；
  if('0103'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010301'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation','010301');
  }
  //（3）若业务方向（小类）=其他，该自动反显“其他”；
  if('0109'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010901'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation','010901');
  }
  //（4）若业务方向（小类）=医疗卫生服务，无默认值，手工选择，选项：口腔 30、医美 31、血透 6、眼科 7、康养 8、皮肤病 9、公立医院 10、民营综合及其他 11；
  if('0101'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010101','010102','010103','010104','010105','010106','010107','010108'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation',null);
  }
  //（5）业务方向（小类）=药械制造 4，无默认值，展示选项：义齿加工厂12  、中药 13、化药 14、原料药 15、中间体 16、其他 34 ；
  if('0104'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010401','010402','010403','010404','010405','010901'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation',null);
  }
  //（6）若业务方向（小类）=CXO 5，无默认值，展示选项：CRO 26、CDMO 27、其他34；
  if('0105'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010501','010502','010503'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation',null);
  }
  //（7）若业务方向（小类）=检验检测 6，无默认值，展示选项：环境 17、食品 18、其他 34
  if('0106'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010601','010602','010603'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation',null);
  }
  //（8）若业务方向（小类）=医疗器械批发零售业 7，无默认值，展示选项：口腔 30、医美 31、影像 19、其他 34 ；
  if('0107'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010701','010702','010703','010704'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation',null);
  }
  //（9）若业务方向（小类）=科学仪器批发零售业，该字段默认为“科学仪器批发零售业务”；
  if('0108'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['010801'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation','010801');
  }
  //（10）若业务方向（小类）=金属加工，业务方向（细分）=金属加工；
  if('0201'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020101'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation','020101');
  }
  //（11）若业务方向（小类）=塑胶加工 10，业务方向（细分）=塑胶加工；
  if('0202'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020201'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation','020201');
  }
  //（12）若业务方向（小类）=纺织加工 ，业务方向（细分）=纺织加工；
  if('0203'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020301'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation','020301');
  }
  //（13）若业务方向（小类）=电子加工、业务方向（细分）=电子加工；
  if('0204'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020401'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation','020401');
  }
  //（14）若业务方向（小类）=印刷包装，业务方向（细分）=印刷包装；
  if('0205'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
        return _this.segDict.filter(item => ['020501'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation','020501');
  }
  //（14）若业务方向（小类）=印刷包装，业务方向（细分）=印刷包装；
  if('0206'==bizDirectionSmall){
    _this.voInfo.setItemDict('bizDirectionSegmentation',()=>{
      return _this.segDict.filter(item => ['020601'].contains(item.code));
    });
    _this.voInfo.setValue('bizDirectionSegmentation','020601');
  }

}

const initActualController =() =>{
  if (props.reading) return;
  if (_this.voInfo.getValue('actualControllerId')) return;
  if (!_this.voInfo.getValue('lesseeId')) return;
  _this.voInfo.invoke('getActualController',{lesseeId:_this.voInfo.getValue('lesseeId')}).then((res) => {
    if (res) {
      _this.voInfo.setData({
        actualControllerId: res.actualControllerId,
        actualControllerName :res.actualControllerName,
        actualIdNo :res.actualIdNo,
      });
    }
  })
}

const tempSaveBaseInfo = () => {
  state.certificateCode = '';
  state.licenseReceivedDate = '';
  state.licenseRatificationDate = '';
  state.licenseDueDate = '';
  return new Promise((resovle,reject)=>{
    Promise.all([_this.voInfo.saveWithoutValidate()]).then(r=>{
      props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refresh()

      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}
const beforeSubmit = (successCb,failCb) => {
  state.certificateCode = '';
  state.licenseReceivedDate = '';
  state.licenseRatificationDate = '';
  state.licenseDueDate = '';
  return new Promise((resovle,reject)=>{
    Promise.all([_this.voInfo.saveData()]).then(r=>{
      props.getSubRegionComponent&&props.getSubRegionComponent('RiskInfoMainPage')&&props.getSubRegionComponent('RiskInfoMainPage').refresh&&props.getSubRegionComponent('RiskInfoMainPage').refresh()

      resovle()
      successCb && successCb()
    }).catch(e=>{
      failCb && failCb()
      reject(e)
    })
  })
}

const bizDirectionSegmentationOnChange = (text) =>{
  _this.voInfo.setValue('differentiatedPricingId',null);
  _this.voInfo.setItemDict('differentiatedPricingId',[])
  if (!text) return;
  if(text){
    _this.voInfo.invoke('getDifferentiatedPricing',_this.voInfo.getData()).then((res) => {
      if (res) {
        res.forEach(item => {
          if(item.code===state.differentiatedPricingId){
            _this.voInfo.setValue('differentiatedPricingId',state.differentiatedPricingId);
          }
        });
        _this.voInfo.setItemDict('differentiatedPricingId',res);
      }
    })
  }else{

  }
}

const changeInfo= (properties, values, allValues)=>{
  let {bizType,bizDirectionBig,bizDirectionSmall,bizDirectionSegmentation} = allValues;
  if(bizType&&bizDirectionBig&&bizDirectionSmall&&bizDirectionSegmentation){
    _this.voInfo.invoke('getDifferentiatedPricing',_this.voInfo.getData()).then((res) => {
      if (res) {
        console.log(res)
        _this.voInfo.setItemDict('differentiatedPricingId',res);
      }
    })
  }
}

const getBizType =() =>{
  return _this.voInfo.getValue('bizType')
}

const refresh = ()=>{
  return new Promise((resolve,reject)=>{
    _this.$rest.get(`/credit/getCopyProjManage/${_this.projManageId}`).then(data=>{
      _this.voInfo.setValue('projAmt',data.data.projAmt)
      resolve()
    }).catch(e=>{
      reject(e)
    })
  })

}

const _renderBaseInfo = () => {
  return (
    <Spin spinning={state.loading}>
      <DetailInfo
          dataFormId="credit-CopyBaseInfo"
          dataReady={dataReady}
          contextPath={'pre'}
          formReady={formReady}
          // onValuesChange={changeInfo}
          saveMessageEnable={false}
          params={{projManageId  :_this.projManageId }}
          reading={props.reading}
      />
    </Spin>
  )
}


defineExpose({
  // 暴露方法供父组件调用
  tempSaveBaseInfo,
  getBizType,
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
