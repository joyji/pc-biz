<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
import {cache} from '@amix/tools'
import {Button, Currency, DatePicker, Message, Modal, Select, Tooltip} from '@amix/components'
import {nextTick, onUnmounted} from "vue";
import PetModel from './PetModel/PetModel.vue'; 
import  * as tool from './PetModel/tool'
import {getComponentLangData} from "@amix/components/utils/lang";
import * as dataForm from "@amix/components/utils/dataform";

const _this = getCurrentInstance().proxy;

let insThis = {};
const props = defineProps(["procId", "readOnly", "taskDefKey", "getSubRegionComponent"]);
const styleObj = {marginLeft: '10px', width: 'calc(100% - 15px)'}
const userId = cache.getUser().id;
const ResultContent = '请判断是否通过50万快批';
let _index = 0

const state = reactive({
  subjectId: '',// 评估主体Id
  modelInfoId: '',// 风控模型Id
  modelInfo2Id: '',// 普惠空腔风险模型_50万快批_V12 风控模型Id
  editModeColumns: ['indexValue', 'remark'],// 可编辑的字段
  currentModelCode: '',// 风险模型的Code
  currentModelCode2: 'PuHuiKouQiang_SJ_kp',// 普惠空腔风险模型_50万快批_V12 风险模型的Code
  showModelResult: false,// 是否展示风险结果
  showModelResult2: false,// 普惠空腔风险模型_50万快批_V12 是否展示风险结果
  showV12: false,// 是否展示V12 模型列表信息(仅当模型是V16且结果是"请判断是否通过50万快批模型"时,才展示V12 的列表信息)
  hideRisk: false,
  refresh: false,
  tempMsg: '',
  tempMsg2: '',
  isStandingFlag: false, // 台账展示标识
  migrationFlag: false, // 迁移标识
  isLoading:false,
  pageId:Math.uuid(),
  showPetModel:false,
})
const petModelRef=ref({});
const petModelCode='petmodel'

/**
 * 调用逻辑:
 * 1.credit-riskModelInfo 头部:可切换评估主体 ,风险模型 和 项目,切换模型时,根据新的modelInfoId 更新 风控模型配置信息列表;
 * 2.credit-riskModelItemConfig 风控模型配置信息列表 (页面可编辑且有权限的用户,才可以输入部分字段的值);
 * 3.点击下一步 ,先进行前端校验,再调用 saveAsRateSysModelDetails 保存用户输入的风险模型明细信息,再根据用户的输入调用 getAsRateSysRateModelResult, 获取评级系统风险模型结果信息.
 * 4.结果获取后,展示出来: credit-riskModelItemInfo 风控模型结果信息[展示]
 * 5.当用户再次进入风险信息页面,则展示上一次的风险信息列表和结果.
 * 6.当前流程的风险模型是口腔快批模型(V16)且结果为 "请判断是否通过50万快批模型"时,展示V12的风险模型信息列表,
 * 否则不展示V12的信息;输入V12 的字段值之后,点击下一步,校验V12的信息后,调用结果获取V12 的风险结果.
 *
 * 字段解释:
 * isVisiable 是否可见 1:不可见
 * readonlyRemark 只读编辑 1:只读
 *
 * 权限说明:
 * 信审经理有编辑权限,且有必填校验.其他岗位,风险模型列表只读
 * 页面是只读状态时,所有字段禁止编辑
 */

onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

// 模型详情
const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
}
const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;
  state.projManageId=insThis.voInfo.getValue("projManageId");
  state.modelInfoId = insThis.voInfo.getValue('id');// 仅用于页面初始化加载.当做切换时,使用最新的id更新列表
  state.migrationFlag = insThis.voInfo.getValue('migrationFlag') === 'Y';// 迁移标识
  state.currentModelCode = insThis.voInfo.getValue('riskModel');// 风险模型的Code
  if (state.currentModelCode === 'N') {
    state.hideRisk = true;
  }
  insThis.voInfo.setValue("procId", props.procId)
  _this.$rest.post(`/pre/projCredit/risk/getAsRateSysAllModelList`, {}, {}, 'pre');
  _this.$rest.post(`/pre/projCredit/risk/getAsRateSysModelInfo`, insThis.voInfo.getData(), {}, 'pre').then(res => {
    if (res && res.code === '00000000' && res.data) {
      state.modelInfo2Id = res.data.id;
      state.showModelResult2 = res.data.status === "1" && state.modelInfo2Id !== null;
    }
  });

  // 格式化评估主体数据源
  updateEvaluationSubjectData();

  insThis.voInfo.setItemLabelItemName('projNo', '请选择项目')
  insThis.voInfo.setItemTips('projNo', '可克隆选中项目的风险模型指标值！注：需【选中项目的风险模型】与【当前的风险模型】一致才可以克隆，若不一致将无法克隆成功。')
  insThis.voInfo.setReadingMode('projNo', true);// 禁用项目编号的文本框

  // 项目编号（选择项目）
  insThis.voInfo.setItemSuffix('projNo', (text, record, i) => {
    return <DataTablePicker
        dataFormId="credit-selectICreditlist"
        params={{userId: userId}}
        contextPath="pre"
        pageSize={10}
        title='选择项目'
        iconClick={openChooseProj}
        onOk={(e, row) => {
          if (!row) {
            Message.warn('请选择一条数据');
            return;
          }
          insThis.voInfo.setValue("projNo", row.projNo);
          insThis.voInfo.setValue("projManageId", row.projManageId);
          state.projManageId= row.projManageId;
          nextTick(() => {
            if(!isPetModel()){
              getRiskModelDetails()
            }else{
              getRiskModelPetDetails();
            }
          })
        }}
    />;
  });

  const riskModel = insThis.voInfo.getValue('riskModel');
  if (!riskModel) {
    insThis.voInfo.setItemVisible('projNo', false);
  }
  if(insThis.voInfo.getValue('riskModel')!= petModelCode){//宠物模型不走该逻辑
  const riskModelDict = insThis.voInfo.getDictItems('riskModel');
  if (riskModelDict.length === 2 && state.currentModelCode !== 'N' ) {
    const currentModel = riskModelDict.filter(it => it.code !== 'N')[0];
    if(currentModel.code!==petModelCode){
      insThis.voInfo.setValue('riskModel', currentModel.code);
      insThis.voInfo.setValue('riskModelName', currentModel.name);
    }
  }
  if (riskModelDict.length === 1 && state.currentModelCode !== 'N' && riskModelDict[0].code!=petModelCode) {
    insThis.voInfo.setValue('riskModel', riskModelDict[0].code);
    insThis.voInfo.setValue('riskModelName', riskModelDict[0].name);
  }
  }else{
    state.projManageId=insThis.voInfo.getValue("projManageId");
    state.showPetModel=true;   
  }
  nextTick(() => {
    state.showModelResult = insThis.voInfo.getValue('status') === "1" && state.modelInfoId !== null;
  })
};
// 格式化评估主体数据源
const updateEvaluationSubjectData = () => {
  // 格式化评估主体数据源
  const subjectOpts = fmtSubjectOpts();
  state.subjectId = insThis.voInfo.getValue('evaluationSubjectPersonId') || subjectOpts[0].code;
  let evaluationSubject = '';
  if (subjectOpts.filter(it => it.code === state.subjectId).length === 0) {
    evaluationSubject = insThis.voInfo.getValue('evaluationSubjectPerson')
    subjectOpts.push({name: evaluationSubject, code: state.subjectId})
  } else {
    evaluationSubject = subjectOpts.filter(it => it.code === state.subjectId)[0].name;
  }
  insThis.voInfo.setValue('evaluationSubjectId', state.subjectId);
  insThis.voInfo.setValue('evaluationSubject', evaluationSubject);

  // 评估主体下拉框
  insThis.voInfo.setItemTemplate('evaluationSubject', (text, record, index) => {
    return <Select options={subjectOpts} readOnly={props.readOnly || subjectOpts.length === 1} value={state.subjectId}
                   onChange={(e) => {
                     state.subjectId = e;
                     const name = subjectOpts.filter(it => it.code === e)[0].name;
                     insThis.voInfo.setValue('evaluationSubjectId', e);
                     insThis.voInfo.setValue('evaluationSubject', name);
                     if(petModelRef?.value){
                       petModelRef.value.setSubjectInfo({id:e,name:name})
                     }
                   }
                   }></Select>
  })
}
// 格式化“评估主体”下拉框数据源
const fmtSubjectOpts = () => {
  const evaluationSubjectStr = insThis.voInfo.getValue('evaluationSubject');
  const evaluationSubjectIdStr = insThis.voInfo.getValue('evaluationSubjectId');
  const subjectArr = evaluationSubjectStr.split(',');
  const subjectIdArr = evaluationSubjectIdStr.split(',');
  let options = [];
  options = subjectArr.map((subject, index) => {
    const [label, id] = subject.split('|');
    return {
      name: label,
      code: subjectIdArr[index] || ''
    }
  })
  return options;
}
// 选择项目
const openChooseProj = () => {
  if (props.readOnly) {
    return false;
  }
  //宠物模型、仅发起岗可编辑
  if(isPetModel() && !tool.isPromoter(props.taskDefKey)){
    return false;
  }
  return true;
}
// 获取模型明细
const getRiskModelDetails = () => {
  const riskModel = insThis.voInfo.getValue("riskModel");// 模型码值
  const projManageId = insThis.voInfo.getValue("projManageId");// 项目ID
  _this.$rest.post(`/pre/projCredit/risk/getRiskModelDetails/${projManageId}/${riskModel}/${props.procId}`, {}, {}, 'pre').then(res => {
    if (res && res.code === '00000000') {
      const result = res?.data;
      if (result && result.length > 0) {
        resetByProjectInfo(result);
      }
    } else {
      _this.$Message.error('模型指标值未录入完整，请检查！\n' +
          '若可编辑内容未录入，请先录入再获取模型结果；\n' +
          '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
    }
  }).catch(err => {
    console.log("获取模型明细错误" + err)
    _this.$Message.error('模型指标值未录入完整，请检查！\n' +
        '若可编辑内容未录入，请先录入再获取模型结果；\n' +
        '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
  })
}

const getRiskModelPetDetails = () => {
   const riskModel = insThis.voInfo.getValue("riskModel");// 模型码值
   const projManageId = insThis.voInfo.getValue("projManageId");// 项目ID

  //切换项目时，更新页面指标详情信息
  _this.$rest.post(`/pre/projCredit/risk/pet/getRiskModelPetDetails/${state.projManageId}/${riskModel}/${props.procId}`, {}, {}, 'pre').then(res=>{
    if(res.code==='00000000' && res.data){
      if (res.data[0]?.modelInfoId){
        petModelRef.value.changeProject(res.data[0]?.modelInfoId)
      }
    }
  })
}

// 根据项目的数据，重置可编辑的字段值
const resetByProjectInfo = (result) => {
  let allData = insThis.voList.getData();
  allData = allData.filter(it => it.readonlyRemark !== 1 && it.isVisiable !== 1);
  allData.forEach((record, i) => {
    const len = result.filter(it => it.dataName === record.dataName).length;
    if (len > 0) {
      const resItem = result.filter(it => it.dataName === record.dataName)[0]
      record.indexValue = resItem.indexValue;// 从项目中带值
      insThis.voList.setCellData(record.__key, 'indexValue', record.indexValue);
    }
  })
}

// 监听模型详情-模型切换时-请求模型明细
const riskModelChange = async (properties, values, allValues) => {
  // 模型切换
  state.isLoading=true
  if ('riskModel' in values) {
    if(values.riskModel==='PuHuiKouQiang_SJ_kpzr'){
      state.currentModelCode2 = 'PuHuiKouQiang_SJ_kp'
    }else{
      state.currentModelCode2 = ''
    }
    const riskModelValue = values.riskModel;
    state.currentModelCode = riskModelValue;
    if (riskModelValue) {
      if (riskModelValue === 'N') {
        state.hideRisk = true;
        state.showPetModel=false;
        // 模型切换，保存模型详情
        _this.$rest.post(`/pre/projCredit/risk/saveAsRateSysModelInfo`, insThis.voInfo.getData(), {}, 'pre');
      } else {
        //宠物模型切换的时候,保存模型详情
        if(riskModelValue===petModelCode){          
          //权限判断模型切换，保存模型详情
          let petModelType='';//petModelType:"cust"(小程序)、“proj”（首岗/业端）、"credit"(信审)
          if(tool.isCreditor(props.taskDefKey)){
              petModelType="credit" //信审
            }else if(tool.isPromoter(props.taskDefKey)){
              petModelType="proj" //首岗/业端
            }
            if(!petModelType){
              _this.$Message.warn('当前用户非首岗发起人、也非信审经理,无法调用宠物模型数据！');
              return;
          }
          insThis.voInfo.setValue("petModelType", petModelType);
          _this.$openLoading();
          _this.$rest.post(`/pre/projCredit/risk/pet/saveAsRateSysModelInfo`, insThis.voInfo.getData(), {}, 'pre').then(res=>{
            _this.$closeLoading();
            state.showPetModel=true;    
          }).catch(err=>{
            console.error(err,'宠物模型数据初始化加载发生错误:'+err.message);
            _this.$Message.warn('宠物模型数据初始化加载发生错误，请联系管理员');
            _this.$closeLoading();
          });
        }
        else{
          state.showPetModel=false;   
          // state.hideRisk = true;
          // 模型切换保存模型详情
          _this.$rest.post(`/pre/projCredit/risk/saveAsRateSysModelInfo`, insThis.voInfo.getData(), {}, 'pre').then(res => {
            state.modelInfoId = res?.data?.id;// 更新模型ID
            insThis.voInfo.setItemVisible('projNo', true);
            if (res?.data?.status === '1'){
              state.showModelResult = true;
            } else {
              state.showModelResult = false;
            }
            getModelIndexs(() => {
              nextTick(() => {
                state.hideRisk = false;
                insThis.voList && insThis.voList.refresh(); // 刷新模型明细
              })
            });
          });
        }
      }
    } else {
      insThis.voInfo.setItemVisible('projNo', false);
      $('#pnlModelRisk').hide();
    }
  }
}
// 获取模型明细
const getModelIndexs = (cb) => {
  const riskModel = insThis.voInfo.getValue("riskModel");// 模型码值
  const projManageId = insThis.voInfo.getValue("projManageId");// 项目ID
  const objectType = insThis.voInfo.getValue("objectType");// 项目类型
  _this.$rest.post(`/pre/projCredit/risk/getAsRateSysModelDetail/${props.procId}/${projManageId}/${riskModel}/${objectType}`, {}, {}, 'pre').then(res => {
    if (res && res.code === '00000000') {
      cb && cb()
    } else {
      _this.$Message.error('模型指标值未录入完整，请检查！\n' +
          '若可编辑内容未录入，请先录入再获取模型结果；\n' +
          '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
    }
  }).catch(err => {
    console.log('获取模型明细错误' + err)
    _this.$Message.error('模型指标值未录入完整，请检查！\n' +
        '若可编辑内容未录入，请先录入再获取模型结果；\n' +
        '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
  })
}

// 模型列表
const riskFormReady = (voList) => {
  insThis.voList = voList;
}
const riskDataReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.setData(insThis.voList.getData().map(item=>{
    return {...item,readonlyRemark:((props.readOnly || !isCreditManager()) || item.readonlyRemark === '1') ? 1 : item.readonlyRemark}
  }))
  // console.log('riskDataReady name:---', insThis.voList.getData()[0].catalogName);
  insThis.voList.setColumnTemplate("indexValue", (text, record, i) => {
    // 控制页面编辑状态[临时注释]
    // record.readonlyRemark = ((props.readOnly || !isCreditManager()) || record.readonlyRemark === '1') ? 1 : record.readonlyRemark;
    // PuHuiYiMei_FXMX 普惠医美-风险模型_V8
    if (state.currentModelCode === 'PuHuiYiMei_FXMX') {
      return getItemComp_PuHuiYiMei_FXMX(text, record, i);
    }
    // 普惠口腔风险模型 50万快批准入V16
    else if (state.currentModelCode === 'PuHuiKouQiang_SJ_kpzr') {
      return getItemComp_PuHuikouQiang_SJ_kpzr(text, record, i)
    }
    // 普惠空腔风险模型_50万快批_V12
    else if (state.currentModelCode2 === 'PuHuiKouQiang_SJ_kp') {
      return getItemComp_PuHuiKouQiang_SJ_kp(text, record, i)
    }
    // 业务支持模型
    else if (state.currentModelCode === 'Business_policy') {
      return getItemComp_Business_policy(text, record, i,insThis.voList)
    } else {
      return getItemComp(text, record, i)
    }
  })
  const allData = insThis.voList.getData();
  const keys = [];
  // 批量设置 不可见
  allData.forEach(item => {
    if (item.isVisiable === '1') {
      keys.push(item);
    }
  })
  insThis.voList.hiddenRows(keys, reSortIndex);
  nextTick(()=>{
    state.isLoading=false
  })
}
// 普惠医美-风险模型_V8
// eslint-disable-next-line camelcase
const getItemComp_PuHuiYiMei_FXMX = (text, record, i) => {
  // 评估主体(根据头部下拉选择,来更新此处的值)
  if (record.dataName === 'Lessee_name') {
    record.readonlyRemark = 1;// 评估主体不允许手动修改
    record.indexValue = insThis.voInfo.getValue("evaluationSubject");// 评估主体取头部下拉框的数据
  }

  if (record.dataName === 'Lessee_address') {
    // record.readonlyRemark=1;//评估主体地址不允许手动修改
    // record.indexValue=  record.indexValue ?record.indexValue : setLesseeAddress(record);
    if (!record.indexValue) {
      setLesseeAddress(record);
    }
    return getRecodResult(text, record, i)
  } else {
    return getRecodResult(text, record, i)
  }
}
// 获取评估主体地址（实际由项目决定）
const setLesseeAddress = async (record) => {
  const projManageId = insThis.voInfo.getValue('projManageId');
  const objectType = insThis.voInfo.getValue('objectType');
  await _this.$rest.post(`/pre/projCredit/risk/getDeviceSetAddress/${projManageId}/${objectType}`, {}, {}, 'pre').then(res => {
    if (res) {
      record.indexValue = res.data;
    } else {
      _this.$Message.error("获取评估主体地址失败");
    }
  }).catch(err => {
    console.log("获取评估主体地址错误" + err);
    _this.$Message.error("获取评估主体地址错误")
  })
}
const getRecodResult = (text, record, i) => {
  return getItemComp(text, record, i, () => {
        if (record.dataName === 'Eval_Business_area') {// 经营面积:限制正数
          if (!record.indexValue || record.indexValue <= 0) {
            record.error = record.dataDescribe + '必须大于0';
            _this.$Message.warn(record.error);
            nextTick(() => {
              record.indexValue='';
            })
            return;
          }
          record.indexValue = parseInt(record.indexValue);
        } else if (record.dataName === 'Lease_term') { // 项目申请期限(月)
          const msg = checkNumber(record.indexValue, record.dataDescribe, 1);
          if (msg) {
            record.error = msg
            _this.$Message.warn(msg);
            nextTick(() => {
              record.indexValue='';
            })
            return;
          }
        } else if (record.dataName === 'C_Stock_right_per' || record.dataName === 'Daily_deposits_recent6m' || record.dataName === 'C_oprate_debt_total'
            || record.dataName === 'C_debt_total' || record.dataName === 'Controller_local_house_account') {// 限制0和正数，保留XX位小数
          // 实控人持股比例(%) C_Stock_right_per 限制0和正数，保留两位小数
          // 实控人及承租人近半年银行账户日均存款总额(万元) Daily_deposits_recent6m 限制0和正数，保留两位小数
          // 实控人及承租人经营性金融债务总额(万元) C_oprate_debt_total 限制0和正数，保留两位小数
          // 实控人及承租人负债总额(万元) C_debt_total 限制0和正数，保留两位小数
          // 实际控制人可落实房产总价值(万元) Controller_local_house_account 限制0和正数，保留两位小数
          const msg = checkNumber(record.indexValue, record.dataDescribe, 0);
          if (msg) {
            record.error = msg
            _this.$Message.warn(msg);
            nextTick(() => {
              record.indexValue='';
            })
            return;
          }
          let count = 0;
          if (record.dataFormat === 'Number' || record.dataFormat === 'Currency1') {
            count = 2;
          } else if (record.dataFormat === 'Number2' || record.dataFormat === 'Currency2') {
            count = 6;
          }
          record.indexValue = parseFloat(record.indexValue).toFixed(count);
        } else if (record.dataName === 'Establish_years' || record.dataName === 'C_operation_time_ym' || record.dataName === 'C_operation_time_sm' ) {// 限制0和正数，保留XX位小数
          // 实控人持股医美机构最长经营时间(年) C_operation_time_ym 限制0和正整数
          // 实控人持股生美机构最长经营时间(年) C_operation_time_sm 限制0和正整数
          // 承租人经营年限(年) Establish_years 限制0和正整数
          const msg = checkNumber(record.indexValue, record.dataDescribe, 0);
          if (msg) {
            record.error = msg
            _this.$Message.warn(msg);
            nextTick(() => {
              record.indexValue='';
            })
            return;
          }
          record.indexValue = parseInt(record.indexValue).toFixed(0);
        }
      }
  );
}
// 普惠口腔风险模型 50万快批准入V16
// eslint-disable-next-line camelcase
const getItemComp_PuHuikouQiang_SJ_kpzr = (text, record, i) => {
  // 评估主体(根据头部下拉选择,来更新此处的值)
  if (record.dataName === 'Eval_subject_name') {
    record.readonlyRemark = 1;// 评估主体不允许手动修改
    record.indexValue = insThis.voInfo.getValue("evaluationSubject");// 评估主体取头部下拉框的数据
  }
  return getItemComp(text, record, i, (e) => {
        // 项目申请期限(月)
        if (record.dataName === 'Lease_term') {
          let msg = checkNumber(record.indexValue, record.dataDescribe, 1);
          if (msg) {
            record.error = msg
            _this.$Message.warn(msg);
            nextTick(() => {
              record.indexValue='';
            })
            return;
          }
        }
        // 限制0和正数
        if (record.dataName === 'Operating_years_in' || record.dataName === 'Credit_balance_controller_in' || record.dataName === 'C_net_property_value' || record.dataName === 'Consumer_credit_exposure_in'
            || record.dataName === 'C-Max_orgnize_years') {
          // 承租人开业至今持续经营年限（年，精确至月）Operating_years_in 限制0和正数 精确到小数点后6位
          // 实际控制人个人信用报告中反映信贷余额（万元） Credit_balance_controller_in 数值，0和正数 千分符显示，精确到小数点后6位
          // 可核实实际控制人净房产价值(万元) C_net_property_value 数值，0和正数 千分符显示，精确到小数点后6位
          // 实际控制人目前经营性/消费型信用敞口(万元)(含对外担保) Consumer_credit_exposure_in 数值，0和正数 千分符显示，精确到小数点后6位
          // 最长可核实在营口腔医疗机构的年限(年，精确至月） C-Max_orgnize_years 数值，0和正数 千分符显示，精确到小数点后6位
          let msg = checkNumber(record.indexValue, record.dataDescribe, 0);
          if (msg) {
            record.error = msg
            _this.$Message.warn(msg);
            nextTick(() => {
              record.indexValue='';
            })
            return;
          }
          let count = 0;
          if (record.dataFormat === 'Number' || record.dataFormat === 'Currency1') {
            count = 2;
          } else if (record.dataFormat === 'Number2' || record.dataFormat === 'Currency2') {
            count = 6;
          }
          record.indexValue = parseFloat(record.indexValue).toFixed(count);
        } else if (record.dataName === 'C-Org_num') {
          // 实际控制人名下口腔机构数 C-Org_num 0和正整数
          let msg = checkNumber(record.indexValue, record.dataDescribe, 0);
          if (msg) {
            record.error = msg
            _this.$Message.warn(msg);
            nextTick(() => {
              record.indexValue='';
            })
            return;
          }
          record.indexValue = parseInt(record.indexValue).toFixed(0);
        }
      }
  );
}
// 业务支持
// eslint-disable-next-line camelcase
const getItemComp_Business_policy = (text, record, i,currentVoList) => {
  // 评估主体(根据头部下拉选择,来更新此处的值)
  if (record.dataName === 'Business_policy_109') {
    record.readonlyRemark = '1';// 评估主体不允许手动修改
    record.indexValue = insThis.voInfo.getValue("evaluationSubject");// 评估主体取头部下拉框的数据
  }
  return getItemComp(text, record, i, (e) => {
    // 项目申请期限(月)
    if (record.dataName === 'C-Lease_term') {
      const msg = checkNumber(record.indexValue, record.dataDescribe, 1);
      if (msg) {
        record.error = msg
        _this.$Message.warn(msg);
        nextTick(() => {
          record.indexValue='';
        })
        return;
      }
    }
    // 限制0和正数
    if (record.dataName === 'Investment_scope_in' || record.dataName === 'Mortgage_balance' || record.dataName === 'Controller_net_property_value' || record.dataName === 'Credit_balance_controller'
        || record.dataName === 'Average_daily_deposit' || record.dataName === 'Operating_years' || record.dataName === 'Max_orgnize_years') {
      const msg = checkNumber(record.indexValue, record.dataDescribe, 0);
      if (msg) {
        record.error = msg
        _this.$Message.warn(msg);
        nextTick(() => {
          record.indexValue='';
        })
        return;
      }
    }
  },null,currentVoList);
}
// 获取字段对应的组件(通用方法)
const getItemComp = (text, record, i, onBlurCb, onChangeCb, currentVoList = insThis.voList) => {
  let dataFormat = record.dataFormat;
  let comp = null;
  let isReadOnly = props.readOnly || record.readonlyRemark == 1;
  switch (dataFormat) {
    case 'Input':
      comp = <input id={record.id} type="text" placeholder='请输入' class='txt' value={text} readOnly={isReadOnly}
                    style={styleObj} onChange={(e) => {
        e && currentVoList.setCellData(record["id"], 'indexValue', e.target.value);
        record.help = record.must == 'Y' && !e.target.value
        onBlurCb && onBlurCb(e);
      }}/>;
      break;
    case 'Integer':// 处理整数校验
      comp = <input type="number" class='txtNum' value={text} min={0} max={100} readOnly={isReadOnly} style={styleObj}
                    onChange={(e) => {
                      e && currentVoList.setCellData(record["id"], 'indexValue', e.target.value);
                      record.help = record.must == 'Y' && !e.target.value
                      onBlurCb && onBlurCb(e);
                    }}/>;
      break;
    case 'Number':// 处理2位小数
      comp = <input type="number" class='txtNum' value={text} min={0} max={100} readOnly={isReadOnly} style={styleObj}
                    onChange={(e) => {
                      e && currentVoList.setCellData(record["id"], 'indexValue', e.target.value);
                      record.help = record.must == 'Y' && !e.target.value;
                      onBlurCb && onBlurCb(e);
                    }}/>;
      break;
    case 'Number2':// 处理6位小数
      comp = <input type="number" class='txtNum' value={text} min={0} readOnly={isReadOnly} style={styleObj}
                    onChange={(e) => {
                      e && currentVoList.setCellData(record["id"], 'indexValue', e.target.value);
                      record.help = record.must == 'Y' && !e.target.value;
                      nextTick(() => {
                        onBlurCb && onBlurCb(e);
                      })
                    }}/>;
      break;
    case 'Date':
      comp = <DatePicker value={text} format={'YYYY-MM-DD'} readOnly={isReadOnly} style={styleObj} onChange={(e) => {
        currentVoList.setCellData(record["id"], 'indexValue', e);
        record.help = record.must == 'Y' && !e;
      }}/>
      break;
    case 'DateM':
      comp = <DatePicker value={text} format={'YYYY-MM'} readOnly={isReadOnly} style={styleObj} onChange={(e) => {
        currentVoList.setCellData(record["id"], 'indexValue', e);
        record.help = record.must == 'Y' && !e;
      }}/>
      break;
    case 'DateTime':
      comp = <DatePicker value={text} format={'YYYY-MM-DD HH:mm:ss'} readOnly={isReadOnly} style={styleObj}
                         onChange={(e) => {
                           currentVoList.setCellData(record["id"], 'indexValue', e);
                           record.help = record.must == 'Y' && !e;
                         }}/>
      break;
    case 'Select':
      let {dataValueList} = record;
      let resultList = JSON.parse(dataValueList);
      let options = resultList.map(item => {
        return {code: item.itemNo, name: item.itemName}
      })
      comp = <Select options={options} readOnly={isReadOnly} style={styleObj} value={text} showDefault={true}
                     placeholder={'请选择'} onChange={(e) => {
        currentVoList.setCellData(record["id"], 'indexValue', e);
        record.help = record.must == 'Y' && !e;
        onChangeCb && onChangeCb();
      }}/>
      break;
    case 'Radio':// 处理radio
      let resultListRadio = JSON.parse(record.dataValueList);
      let optionsRadio = resultListRadio.map(item => {
        return {code: item.itemNo, name: item.itemName}
      })
      comp = optionsRadio.map(opt =>
          <><input type="radio" name={state.pageId+record.dataName} class='txtRadio' value={opt.code} style={{margin: '0 10px'}}
                   disabled={isReadOnly}
                   checked={text == opt.code}
                   onChange={(e) => {
                     e && currentVoList.setCellData(record["id"], 'indexValue', e.target.value);
                     record.help = record.must == 'Y' && !e.target.value;
                   }}/>{opt.name}</>
      );
      comp = <div style={{
        display: 'flex',
        justifyContent: 'flex-start',
        alignItems: 'center',
        paddingLeft: '10px'
      }}>{comp}</div>;
      break;
      // case 'CheckBox':// 处理CheckBox
      //   comp = '';
      //   break;
    case 'TextArea':
      comp = <input type="textarea" class='txt' value={text} style={styleObj} readOnly={isReadOnly} onChange={(e) => {
        e && currentVoList.setCellData(record["id"], 'indexValue', e.target.value);
        record.help = record.must == 'Y' && !e.target.value;
      }}/>;
      break;
    case 'Currency1':// 万元(两位小数)
      comp = <Currency isTable decimalDigits={2} suffix={'万元'} value={text} style={styleObj} readOnly={isReadOnly}
                       onChange={(value) => {
                         currentVoList.setCellData(record["id"], 'indexValue', value);
                         record.help = record.must == 'Y' && (value !== 0 && !value);
                         onBlurCb && onBlurCb();
                       }}
      />;
      break;
    case 'Currency2':// 万元(6位小数)
      comp = <Currency isTable decimalDigits={6} suffix={'万元'} value={record.indexValue} style={styleObj}
                       readOnly={isReadOnly} onChange={(value) => {
        currentVoList.setCellData(record["id"], 'indexValue', value);
        record.help = record.must == 'Y' && (value !== 0 && !value);
        onBlurCb && onBlurCb();
      }}
      />;
      break;
    case 'Currency3':// 万
      comp = <Currency isTable decimalDigits={2} suffix={'元'} value={text} style={styleObj} readOnly={isReadOnly}
                       onChange={(value) => {
                         currentVoList.setCellData(record["id"], 'indexValue', value);
                         record.help = record.must == 'Y' && !value;
                         onBlurCb && onBlurCb();
                       }}
      />;
      break;
    default:
      comp = <input type="text" class='txt' value={text} readOnly={isReadOnly} style={styleObj} onChange={(e) => {
        e && currentVoList.setCellData(record["id"], 'indexValue', e.target.value);
        record.help = record.must == 'Y' && !e.target.value;
      }}/>;
      break;
  }
  let helpNode = record.help ? <div class="ro-data-table-td-help"><span>必输字段</span></div> : null;
  let result = record.must == 'Y' ? <div class={'ro-table-editableCell'}>
    <div class={`ro-data-table-td-required ro-data-table-td-com`}>{comp}</div>
    {helpNode}</div> : comp;
  return result
}
// 模型重新排序
const reSortIndex = () => {
  insThis.voList.setColumnTemplate('__i', (text, record, cIndex) => {
    if (record.__hidden === true) {
      _index += 1;
    }
    if (cIndex - _index < 0) {
      _index = 0;
    }
    return cIndex - _index + 1;
  })
}

// 模型下一步
const goNext = () => {
  let allowValue0=[]; // 支持输入0
  _this.$openLoading();
  const projManageId = insThis.voInfo.getValue("projManageId");// 项目ID
  if(state.currentModelCode === 'PuHuiKouQiang_SJ_kpzr'){
    allowValue0 = ['Operating_years_in','Credit_balance_controller_in','C_net_property_value','Consumer_credit_exposure_in','C-Max_orgnize_years','C-Org_num','Price_limit'];
  }
  validate(() => {
    // 保存模型明细并且获取模型结果
    const data = insThis.voList.getData();
    _this.$rest.post(`/pre/projCredit/risk/saveAsRateSysModelDetails/${projManageId}/${props.procId}`, data, {}, 'pre').then(res => {
      if (res && res.data && res.data.id) {
        // 更新模型ID
        state.modelInfoId = res?.data?.id;
        // 刷新模型结果
        showModelResult(null, res, () => {
          insThis.resultVoInfo && insThis.resultVoInfo.refresh();
        });
        _this.$closeLoading();
        _this.$Message.success('模型结果已更新')
      } else {
        _this.$closeLoading();
        // _this.$Message.error('模型指标值未录入完整，请检查！\n' +
        //     '若可编辑内容未录入，请先录入再获取模型结果；\n' +
        //     '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
      }
    }).catch(err => {
      console.log('模型结果更新错误' + err)
      _this.$closeLoading();
      _this.$Message.error('模型指标值未录入完整，请检查！\n' +
          '若可编辑内容未录入，请先录入再获取模型结果；\n' +
          '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
    })
  }, allowValue0)
  // _this.$closeLoading();
}

// 模型结果
const resultFormReady = (voInfo) => {
  insThis.resultVoInfo = voInfo;
}
const resultDataReady = (voInfo) => {
  insThis.resultVoInfo = voInfo;
  // V16快批准入模型结果是:请判断是否通过50万快批,展示V12快批模型
  if (state.currentModelCode === 'PuHuiKouQiang_SJ_kpzr') {
    const modelResult = insThis.resultVoInfo.getValue("modelResult");
    if (modelResult && modelResult.indexOf(ResultContent) > -1) {
      // 保存V12模型详情
      _this.$rest.post(`/pre/projCredit/risk/saveAsRateSysModelInfo`, {
        ...insThis.voInfo.getData(),
        riskModel: 'PuHuiKouQiang_SJ_kp'
      }, {}, 'pre').then(res => {
        state.modelInfo2Id = res?.data?.id; // 更新模型ID
        getKQKPModelIndexs(() => {
          nextTick(() => {
            state.showV12 = true;
          })
        });
      });
    } else {
      state.showV12 = false;
    }
  }
}

// 获取50万快批_V12的明细数据
const getKQKPModelIndexs = (cb) => {
  const riskModel = "PuHuiKouQiang_SJ_kp";// 普惠空腔风险模型_50万快批_V12 风险模型码值
  const projManageId = insThis.voInfo.getValue("projManageId");// 项目ID
  const objectType = insThis.voInfo.getValue("objectType");// 项目ID
  _this.$rest.post(`/pre/projCredit/risk/getAsRateSysModelDetail/${props.procId}/${projManageId}/${riskModel}/${objectType}`, {}, {}, 'pre').then(res => {
    if (res && res.code === '00000000') {
      cb && cb()
    } else {
      _this.$Message.error('获取模型明细失败')
    }
  }).catch(err => {
    console.log('获取模型明细失败错误' + err);
    _this.$Message.error('获取模型明细失败错误')
  })
}

// 50万快批_V12的列表
const v12RiskFormReady = (voList) => {
  insThis.v12VoList = voList;
}
const v12RiskDataReady = (voList) => {
  insThis.v12VoList = voList;
  const allData = insThis.v12VoList.getData();
  const keys = [];
  // 批量设置 不可见
  allData.forEach(item => {
    if (item.isVisiable === '1') {
      keys.push(item);
    }
  })
  insThis.v12VoList.hiddenRows(keys, v12ReSortIndex);
  insThis.v12VoList.setColumnTemplate("indexValue", (text, record, i) => {
    // 普惠空腔风险模型_50万快批_V12
    if (state.currentModelCode2 === 'PuHuiKouQiang_SJ_kp') {
      return getItemComp_PuHuiKouQiang_SJ_kp(text, record, i)
    }
  })
}
// 50万快批_V12重新排序
const v12ReSortIndex = () => {
  insThis.v12VoList.setColumnTemplate('__i', (text, record, cIndex) => {
    if (record.__hidden === true) {
      _index += 1;
    }
    if (cIndex - _index < 0) {
      _index = 0;
    }
    return cIndex - _index + 1;
  })
}
// 50万快批_V12数据加载
// eslint-disable-next-line camelcase
const getItemComp_PuHuiKouQiang_SJ_kp = (text, record, i) => {
  return getItemComp(text, record, i, (e) => {
    // 项目申请期限(月)
    if (record.dataName === 'C-Lease_term') {
      const msg = checkNumber(record.indexValue, record.dataDescribe, 1);
      if (msg) {
        record.error = msg
        _this.$Message.warn(msg);
        nextTick(() => {
          record.indexValue='';
        })
        return;
      }
    }
    // 限制0和正数
    if (record.dataName === 'Investment_scope_in' || record.dataName === 'Mortgage_balance' || record.dataName === 'Controller_net_property_value' || record.dataName === 'Credit_balance_controller'
        || record.dataName === 'Average_daily_deposit' || record.dataName === 'Operating_years' || record.dataName === 'Max_orgnize_years' || record.dataName === 'Consumer_credit_exposure') {
      // 实际控制人作为管理层(董监高)，持有公司超过5%公司股份数量 Investment_scope_in 数值，0和正数 千分符显示，精确到小数点后6位
      // 实际控制人房贷余额（万元） Mortgage_balance 数值，0和正数 千分符显示，精确到小数点后6位
      // 可核实实际控制人净房产价值(万元) Controller_net_property_value 数值，0和正数 千分符显示，精确到小数点后6位
      // 实际控制人个人信用报告中反映信贷余额（万元） Credit_balance_controller 数值，0和正数 千分符显示，精确到小数点后6位
      // 近半年日均存款金额(万元) Average_daily_deposit 数值，0和正数 千分符显示，精确到小数点后6位
      // 最长可核实在营口腔医疗机构的年限(年，精确至月) Max_orgnize_years 数值，0和正数 千分符显示，精确到小数点后6位
      // 实际控制人目前经营性/消费型信用敞口(万元)(含对外担保) Consumer_credit_exposure 万元(六位小数)
      // 承租人开业至今持续经营年限（年，精确至月） Operating_years 限制0和正数
      const msg = checkNumber(record.indexValue, record.dataDescribe, 0);
      if (msg) {
        record.error = msg
        _this.$Message.warn(msg);
        nextTick(() => {
          record.indexValue='';
        })
        return;
      }
      let count = 0;
      if (record.dataFormat === 'Number' || record.dataFormat === 'Currency1') {
        count = 2;
      } else if (record.dataFormat === 'Number2' || record.dataFormat === 'Currency2') {
        count = 6;
      }
      record.indexValue = parseFloat(record.indexValue).toFixed(count);
    }
  }, null, insThis.v12VoList);
}

// 50万快批_V12点击下一步
const goNextV12 = () => {
  _this.$openLoading();
  const projManageId = insThis.voInfo.getValue("projManageId");// 项目ID
  validate(() => {
    // 保存模型明细并且获取模型结果
    const data = insThis.v12VoList.getData();
    const rows = insThis.v12VoList.getData().filter(item =>  item.isVisiable == null && item.must === 'Y' && (item.indexValue == null || item.indexValue === ''))
    if (rows.length > 0){
      _this.$Message.error("风险信息-风险模型必输项未填写")
      return
    }
    _this.$rest.post(`/pre/projCredit/risk/saveAsRateSysModelDetails/${projManageId}/${props.procId}`, data, {}, 'pre').then(res => {
      if (res && res.data && res.data.id) {
        state.modelInfo2Id = res?.data?.id;// 更新模型ID
        showModelResult("PuHuiKouQiang_SJ_kpzr", res, () => {
          insThis.resultVoInfoV12 && insThis.resultVoInfoV12.refresh();
        });
        _this.$closeLoading();
        _this.$Message.success('模型结果已更新')
      } else {
        _this.$closeLoading();
        // _this.$Message.error('模型指标值未录入完整，请检查！\n' +
        //     '若可编辑内容未录入，请先录入再获取模型结果；\n' +
        //     '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
      }
    }).catch(err => {
      console.log('模型结果更新错误' + err)
      _this.$closeLoading();
      _this.$Message.error('模型指标值未录入完整，请检查！\n' +
          '若可编辑内容未录入，请先录入再获取模型结果；\n' +
          '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
    })
  })
  // _this.$closeLoading();
}

// 50万快批_V12的结果
const v12ResultFormReady = (voInfo) => {
  insThis.resultVoInfoV12 = voInfo;
}
const v12ResultDataReady = (voInfo) => {
  insThis.resultVoInfoV12 = voInfo;
}
const getAndSaveIndexs = async (showTips = false,isSubmit) => {
  _this.$rest.post(`/pre/projCredit/risk/saveAsRateSysModelInfo`, insThis.voInfo.getData(), {}, 'pre').then(async res => {
    await insThis.voInfo.refresh();
    updateEvaluationSubjectData();
  }).catch(err => {
    console.log('获取最新指标值发生错误' + err)
    _this.$Message.error('模型指标值未录入完整，请检查！\n' +
        '若可编辑内容未录入，请先录入再获取模型结果；\n' +
        '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
    return Promise.reject();
  });
  if (!insThis.voList) {
    return Promise.resolve();
  }
  _this.$openLoading()
  if (isSubmit && state.currentModelCode !== 'N'){
    // 第一个模型结果
    const resultData = insThis.resultVoInfo?.getData();
    if (!resultData?.id || !state.showModelResult) {
      _this.$Message.warn('风险信息-风险模型-必输项未填写(或未获取模型结果)，请点击模型下一步');
      _this.$rest.post(`/pre/projCredit/risk/stagingAsRateSysModelDetails/${insThis.voInfo.getValue("objectType")}`, insThis.voList.getData(), {}, 'pre').then(async res => {
        await insThis.voInfo.refresh();
      })
      return Promise.reject();
    }
    // 第二个模型结果 和 指标值
    const resultV12Data = insThis.resultVoInfoV12?.getData();
    const configV12Data = insThis.v12VoList?.getData();
    if ( state.showV12 && state.currentModelCode === 'PuHuiKouQiang_SJ_kpzr' && !state.hideRisk && !resultV12Data?.id && configV12Data?.length > 0) {
      _this.$Message.warn('风险信息-风险模型-50万快批模版-必输项未填写(或未获取模型结果)，请点击模型下一步');
      _this.$rest.post(`/pre/projCredit/risk/stagingAsRateSysModelDetails/${insThis.voInfo.getValue("objectType")}`, insThis.v12VoList.getData(), {}, 'pre').then(res => {
        insThis.resultVoInfoV12 && insThis.resultVoInfoV12.refresh();
      })
      return Promise.reject();
    }
  }
  try {
    return await new Promise((resolve, reject) => {
      const data = insThis.voList.getData();
      const objectType = insThis.voInfo.getValue("objectType"); // 项目类型
      if (state.currentModelCode !== 'N') {
        _this.$rest.post(`/pre/projCredit/risk/stagingAsRateSysModelDetails/${objectType}`, data, {}, 'pre').then(async (res_3) => {
          if (res_3) {
            if (res_3.data && res_3.data.id) {
              state.modelInfoId = res_3.data.id;
              await insThis.voInfo.refresh();
              updateEvaluationSubjectData();
              // 显示评级结果
              showModelResult(state.currentModelCode, res_3, () => {
                insThis.resultVoInfo && insThis.resultVoInfo.refresh();
                if (insThis.voList.getData()[0].riskModel === 'PuHuiKouQiang_SJ_kpzr') {
                  state.currentModelCode = insThis.voList.getData()[0].riskModel;
                }
                nextTick(() => {
                  saveV12ListAndResult();
                });
              });
            } else {
              await insThis.voInfo.refresh();
              updateEvaluationSubjectData();
              insThis.voList && insThis.voList.refresh();
            }
            _this.$closeLoading();
            showTips && _this.$Message.success('获取最新指标值成功');
            resolve();
          } else {
            _this.$closeLoading();
            // showTips && _this.$Message.error('模型指标值未录入完整，请检查！\n' +
            //     '若可编辑内容未录入，请先录入再获取模型结果；\n' +
            //     '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
            _this.$Message.error('正在获取模型结果，请稍后点击！');
            reject();
          }
        }).catch(err_1 => {
          _this.$closeLoading();
          console.log('获取最新指标值发生错误' + err_1);
          if (err_1 && err_1.message && err_1.message == '正在获取模型结果，请稍后点击！') {
            _this.$Message.error(err_1.message);
          } else {
            showTips && _this.$Message.error('模型指标值未录入完整，请检查！\n' +
              '若可编辑内容未录入，请先录入再获取模型结果；\n' +
              '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
          }
          reject(err_1);
        });
      } else {
        _this.$closeLoading();
        resolve();
      }
    });
  } catch (err_2) {
    _this.$closeLoading();
    console.log('获取最新指标值发生错误' + err_2.message);
    _this.$Message.error('模型指标值未录入完整，请检查！\n' +
      '若可编辑内容未录入，请先录入再获取模型结果；\n' +
      '若不可编辑的指标未录入，请先完善【项目申请信息】，完善后先点击【获取最新指标值】，再获取模型结果。');
    return await Promise.reject();
  }
}
//是否是宠物模型
const isPetModel = () => {
  return state.currentModelCode==petModelCode;
}


// 保存模型,isSubmit:用来标记当前用户点击的是提交按钮
const tempSave = (showTips = false,isSubmit,isCalculate) => {
  if(isPetModel()){
    if (isCalculate){
      return new Promise((resolve, reject) => {resolve()});
    } else {
      return petModelRef.value.tempSave(showTips,isSubmit);
    }
  }else{
    return getAndSaveIndexs(showTips,isSubmit);
  }
}

// 保存50万快批_V12
const saveV12ListAndResult = () => {
  const objectType = insThis.voInfo.getValue("objectType");// 项目类型
  if (state.currentModelCode === 'PuHuiKouQiang_SJ_kpzr') {
    const modelResult = insThis.resultVoInfo.getValue("modelResult");
    if (modelResult.indexOf(ResultContent) > -1) {
      const data = insThis.v12VoList.getData();
      // const rows = insThis.v12VoList.getData().filter(item =>  item.isVisiable == null && item.must === 'Y' && (item.indexValue == null || item.indexValue === ''))
      // if (rows.length > 0){
      //   _this.$Message.error("风险信息-风险模型必输项未填写")
      //   return
      // }
      _this.$rest.post(`/pre/projCredit/risk/stagingAsRateSysModelDetails/${objectType}`, data, {}, 'pre').then(res => {
        if (res) {
          if (res.data && res.data.id) {
            state.modelInfo2Id = res.data.id;
            showModelResult("PuHuiKouQiang_SJ_kp", res, () => {
              insThis.resultVoInfoV12 && insThis.resultVoInfoV12.refresh();
            });
          } else {
            insThis.v12VoList && insThis.v12VoList.refresh();
          }
        }
      })
    }
  }
}
// 清空基础参数并刷新
const refresh = () => {
  state.refresh = true
  state.subjectId = ''
  state.modelInfoId = ''
  state.modelInfo2Id = ''
  state.editModeColumns = ['indexValue', 'remark']
  state.currentModelCode = ''
  state.currentModelCode2 = 'PuHuiKouQiang_SJ_kp'
  state.showModelResult = false
  state.showModelResult2 = false
  state.showV12 = false
  state.hideRisk = false
  nextTick(() => {
    state.refresh = false;
  })
}

// 公共调用
// 必输项校验
const checkRiskInfo = (cb) => {
  const riskModel = insThis.voInfo.getData().riskModel;
  //不适用的时候，不需要校验 validate
  if (riskModel === 'N') {
    cb && cb();
    return;
  }
  insThis.voInfo.validate(err => {
    if (!err) {
      if (riskModel === 'N') {
        cb && cb()
      } else {
        let rows = "";
        const data =  insThis.voList?.getData();
        if(data && data.length>0){
          rows = data.filter(item =>  item.isVisiable == null && item.must === 'Y' && (item.indexValue == null || item.indexValue === ''));
        }
        if (rows.length > 0){
            _this.$Message.error("风险信息-风险模型必输项未填写")
        } else {
          cb && cb()
        }
      }
    } else {
      _this.$Message.error("风险信息-风险模型必输项未填写")
    }
  })
}
// 限制 >= min
const checkNumber = (val, lable, min = 0) => {
  if (min === 0 && val === 0) {
    return '';
  }
  if (!val || val < min) {
    return `${lable}必须大于或者等于${min}`;
  }
  return '';
}
// 限制 > min
const checkMoreThan = (val, lable, min = 0) => {
  if (!val || val <= min) {
    return `${lable}必须大于${min}`;
  }
  return '';
}
// 信审经理权限控制
const isCreditManager = () => {
  if (["manageCreditFlow1001", "manageCreditFlow1011", "manageCreditFlow1022",
    "manageCreditFlow2001", "manageCreditFlow2011", "manageCreditFlow2022",
    "manageCreditFlow3001", "manageCreditFlow3011", "manageCreditFlow3022",
    "ManageCreditModify1001", "ManageCreditModify1011", "ManageCreditModify1022",
    "ManageCreditModify2001", "ManageCreditModify2011", "ManageCreditModify2022",
    "ManageCreditModify3001", "ManageCreditModify3011", "ManageCreditModify3022",
    "PayApplyFlow_06", "PayApplyFlow_16"].contains(props.taskDefKey)) {
    return true;
  }
  return false;
}
// 业务支持结果明细权限控制
const isCreditManager2 = () => {
  if (["ManageCreditModify1011", "ManageCreditModify1012", "ManageCreditModify1013", "ManageCreditModify1014", "ManageCreditModify1015", "ManageCreditModify1016", "ManageCreditModify1020", "ManageCreditModify1021",
    "ManageCreditModify2011", "ManageCreditModify2012", "ManageCreditModify2013", "ManageCreditModify2014", "ManageCreditModify2015", "ManageCreditModify2016", "ManageCreditModify2020", "ManageCreditModify2021",
    "ManageCreditModify3011", "ManageCreditModify3012", "ManageCreditModify3013", "ManageCreditModify3014", "ManageCreditModify3015", "ManageCreditModify3016", "ManageCreditModify3020", "ManageCreditModify3021",
    "manageCreditFlow1011", "manageCreditFlow1012", "manageCreditFlow1013", "manageCreditFlow1014", "manageCreditFlow1015", "manageCreditFlow1016", "manageCreditFlow1020", "manageCreditFlow1021",
    "manageCreditFlow2011", "manageCreditFlow2012", "manageCreditFlow2013", "manageCreditFlow2014", "manageCreditFlow2015", "manageCreditFlow2016", "manageCreditFlow2020", "manageCreditFlow2021",
    "manageCreditFlow3011", "manageCreditFlow3012", "manageCreditFlow3013", "manageCreditFlow3014", "manageCreditFlow3015", "manageCreditFlow3016", "manageCreditFlow3020", "manageCreditFlow3021",
    "PayApplyFlow_04", "PayApplyFlow_04-1", "PayApplyFlow_06", "PayApplyFlow_06-1", "PayApplyFlow_07", "PayApplyFlow_08", "PayApplyFlow_09", "PayApplyFlow_10", "PayApplyFlow_11", "PayApplyFlow_12", "PayApplyFlow_13", "PayApplyFlow_14", "PayApplyFlow_15", "PayApplyFlow_16", "PayApplyFlow_16-1", "PayApplyFlow_17",
    "manageCreditFlow1007", "manageCreditFlow2007", "ManageCreditModify1007", "ManageCreditModify2007",
    "manageCreditFlow1022", "manageCreditFlow1023", "manageCreditFlow1024","manageCreditFlow2022", "manageCreditFlow2023", "manageCreditFlow2024","manageCreditFlow3022", "manageCreditFlow3023", "manageCreditFlow3024",
    "ManageCreditModify1022", "ManageCreditModify1023", "ManageCreditModify1024","ManageCreditModify2022", "ManageCreditModify2023", "ManageCreditModify2024","ManageCreditModify3022", "ManageCreditModify3023", "ManageCreditModify3024"].contains(props.taskDefKey)) {
    return true;
  }
  if (["manageCreditFlowXXXX"].contains(props.taskDefKey)) {
    const roles = cache.getUser().roles;
    if  (roles) {
      roles.forEach(function(item, index, array) {
        // R0406 信审审查
        // R0405 信审经理
        // R0403 信用审批室负责人
        // R0401 风控中心负责人
        // R0106 风控方向分管领导
        // R0602 国控租赁信审部长
        // R0601 国控租赁CRO
        if (item.code === 'R0406' || item.code === 'R0405' || item.code === 'R0403' || item.code === 'R0401' || item.code === 'R0106' || item.code === 'R0602' || item.code === 'R0601'){
          state.isStandingFlag = true
        }
      })
    }
    return state.isStandingFlag;
  }
  return false;
}
// 列表字段校验
const validate = (callback, allowValue0Arr) => {
  const data = insThis.voList.getData();
  if (data.length === 0) {
    callback(false);
    return;
  }
  if (data.filter(it => it.help).length > 0) {
    _this.$Message.warn('请输入必填项');
    _this.$closeLoading();
    return;
  }
  // 必填,且没有值,且非不可见
  const arr = data.filter(it => it.must === 'Y' && !it.indexValue && it.isVisiable !== '1');
  let resultArr = [];
  if(allowValue0Arr && allowValue0Arr.length>0) {
    arr.forEach((item) => {
      // 如果indexValue值是0 且 该字段存在于allowValue0Arr中 或者 indexValue为空且值不是0（如 null、undefined、NaN等非法类型值时），就放入resultArr中
      if ((parseInt(item.indexValue) === 0 && allowValue0Arr.indexOf(item.dataName) === -1) || parseInt(item.indexValue) !== 0) {
        resultArr.push(item);
      }
    })
  }
  else{
    resultArr=arr;
  }
  if (resultArr && resultArr.length > 0) {
    _this.$Message.warn('请输入必填项');
    _this.$closeLoading();
    return;
  }
  callback && callback()
}
// 展示结果
const showModelResult = (modelValue, res, callback) => {
  if (res) {
    if (modelValue === 'PuHuiKouQiang_SJ_kpzr') {
      state.showModelResult2 = true;
      _this.$rest.post(`/pre/projCredit/risk/getAsRateSysModelInfo`, insThis.voInfo.getData(), {}, 'pre').then(res => {
        if (res && res.code === '00000000' && res.data) {
          state.modelInfo2Id = res.data.id;
          state.showModelResult2 = res.data.status === "1" && state.modelInfo2Id !== null;
        }
      });
      // state.tempMsg2='评级参数:' + JSON.stringify(res.data);
    } else {
      state.showModelResult = true;
      // state.tempMsg='评级参数:' + JSON.stringify(res.data);
    }
    nextTick(() => {
      if (callback) {
        callback()
      }
    })
  }
} 
const initIcon = () => {
  const defaultIcon=<Icon type="Icon-Timeline-Large-Gray1" style={{color:'#DCDCDC',fontSize:'16px'}}/>//默认
  const normalIcon=<Icon type="Icon-Message-Success-2-Medium2" style={{color:'green',fontSize:'16px'}}/>;//正常
  const exceptionIcon=<Icon type="Icon-Message-Warning-2-Medium2" style={{color:'#FF7D00',fontSize:'16px'}}/>;//异常（橙色）
  const unsuiteIcon=<Icon type="gy-unpass" style={{color:'#F53F3F',fontSize:'16px'}}/>//不适用
  return <div class='petIcons'> 
    <div>{defaultIcon}<span class='desc'>默认</span></div>
    <div>{normalIcon}<span class='desc'>正常</span></div>
    <div>{exceptionIcon}<span class='desc'>异常</span></div> 
  </div>
}


 const _render = () => {
  // 控制页面编辑状态[临时注释] false;//
  const isReadOnly = props.readOnly || !isCreditManager() ;
  state.editModeColumns = isReadOnly ? [] : state.editModeColumns;
 
  //宠物模型-仅发起岗允许更换项目信息
  let hasNoRight = isPetModel() ? !tool.isCreditor(props.taskDefKey) : !isCreditManager();
  
  if (state.refresh) {
    return null
  } 
  return (
      <div class="pnlRiskInfo">
        <DetailInfo
            dataFormId="credit-riskModelInfo"
            formReady={formReady}
            dataReady={dataReady}
            onValuesChange={riskModelChange}
            params={{
              procId: props.procId,
              readOnly: props.readOnly
            }}
            contextPath={'pre'}
            reading={props.readOnly || (isPetModel() ? !tool.isCreditor(props.taskDefKey) : !isCreditManager())}
        />
        <div className="pnlNext pet">
          <div><Button disabled={props.readOnly || hasNoRight} type="primary" onClick={() => tempSave(true,false)}>获取最新指标值</Button>
           <span style="color:red;padding-left:12px;font-size:12px;">修改项目信息后，请获取最新指标值！</span>
          </div>
            { state.showPetModel && initIcon() }
        </div>
       {!state.showPetModel && <>
        {
          state.modelInfoId && !state.hideRisk ? <>
            <DataTable
                editMode={false}
                // 只读模式下，设置指定列为可编辑
                editModeColumns={state.editModeColumns}
                dataFormId="credit-riskModelItemConfig"
                formReady={riskFormReady}
                dataReady={riskDataReady}
                reading={props.readOnly}
                contextPath="pre"
                params={{
                  modelInfoId: state.modelInfoId
                }}
                showPagination={false}
                pageSize={0}
                closeSelection
                majorKey={'id'}
            />
            <div className="pnlNext">
              <Button disabled={isReadOnly} type="primary" onClick={() => goNext()}>下一步</Button>
              <div>{state.tempMsg}</div>
            </div>
          </> : null
        }
        {(state.showModelResult && !state.hideRisk) &&
            <DetailInfo
                reading={true}
                dataFormId="credit-riskModelItemInfo"
                formReady={resultFormReady}
                dataReady={resultDataReady}
                contextPath="pre"
                params={{
                  modelInfoId: state.modelInfoId
                }}
            />
        }
        {
          // 业务支持结果明细
          state.showModelResult && !state.hideRisk && state.currentModelCode === 'Business_policy' && isCreditManager2() ?
              <DataTable
                  dataFormId="credit-riskModelItemInfoDetails"
                  params={{
                    modelInfoId: state.modelInfoId
                  }}
                  reading={props.readOnly}
                  showPagination={false}
                  contextPath="pre"
                  pageSize={0}
                  closeSelection
              /> : null
        }
        {
          state.showV12 && state.currentModelCode === 'PuHuiKouQiang_SJ_kpzr' && !state.hideRisk ? <>
            <DataTable
                editMode={false}
                // 只读模式下，设置指定列为可编辑
                editModeColumns={state.editModeColumns}
                dataFormId="credit-riskModelItemConfig"
                formReady={v12RiskFormReady}
                dataReady={v12RiskDataReady}
                reading={props.readOnly}
                contextPath="pre"
                params={{
                  modelInfoId: state.modelInfo2Id
                }}
                showPagination={false}
                pageSize={0}
                closeSelection
                majorKey={'id'}
            />
            <div className="pnlNext">
              <Button disabled={isReadOnly} type="primary" onClick={() => goNextV12()}>下一步</Button>&nbsp;
              <div>{state.tempMsg2}</div>
            </div>
          </> : null
        }
        {
          state.showV12 && state.currentModelCode === 'PuHuiKouQiang_SJ_kpzr' && state.showModelResult2 && !state.hideRisk ? <>
            <DetailInfo
                reading={true}
                dataFormId="credit-riskModelItemInfo"
                formReady={v12ResultFormReady}
                dataReady={v12ResultDataReady}
                contextPath="pre"
                params={{
                  modelInfoId: state.modelInfo2Id
                }}
            />
          </> : null
        }
        </>
      }
        {
          //宠物模型组件
          state.showPetModel && <PetModel ref={petModelRef} {...props} modelCode={state.currentModelCode} projManageId={state.projManageId} modelInfoId={state.modelInfoId} showModelResult={state.showModelResult} getSubRegionComponent={props.getSubRegionComponent}></PetModel>
        }
      </div>
  );
};

defineExpose({
  checkRiskInfo,
  tempSave,
  refresh,
})
</script>
<style lang="less">
.pnlRiskInfo {
  .pnlNext {
    padding: 12px 4px;
  }

  .txtNum, .txt, .ant-picker {
    border: 1px solid #d9d9d9;
    height: 28px !important;
    padding: 2px 9px;
  }

  .txtNum:read-only, .txt:read-only, .ant-picker:read-only {
    background: #F7F8FA;
    border: 1px solid #DCDCDC;
    border-radius: 3px;
    color: rgba(0, 0, 0, 0.5);
  }

  .ro-data-table-td-required.ro-data-table-td-com {
    .txtNum, .txt, .ant-select, .ant-input-group-wrapper {
      margin-left: 15px !important;
      width: calc(100% - 25px) !important;;
    }
  }

  .txtNum:focus, .txt:focus {
    border-color: #347ae3;
    box-shadow: 0 0 0 2px rgba(5, 135, 255, 0.1);
    border-inline-end-width: 1px;
    outline: 0;
  }

  .ro-data-table-td-required {
    justify-content: space-between;

    &:before {
      left: 0;
      width: 10px;
    }
  }

  .ro-data-table-td-required:before {
    left: 0;
    width: 10px;
  }

  .ro-edit-table .ant-table-cell:has(.ro-table-editableCell) .ro-table-editableCell .ant-input-affix-wrapper, .ro-data-table .ant-table-cell:has(.ro-table-editableCell) .ro-table-editableCell .ant-input-affix-wrapper,
  .ro-data-table .ant-table-cell:has(.ro-table-editableCell) .ro-table-editableCell .ant-select .ant-select-selector, .ro-edit-table .ant-table-cell:has(.ro-table-editableCell) .ro-table-editableCell .ant-select .ant-select-selector input, .ro-data-table .ant-table-cell:has(.ro-table-editableCell) .ro-table-editableCell .ant-select .ant-select-selector input,
  .ro-data-table .ant-table-cell:has(.ro-table-editableCell) .ro-table-editableCell .ant-select-single .ant-select-selection-item,
  .ro-data-table .ant-table-cell:has(.ro-table-editableCell) .ro-table-editableCell .ant-select,
  .ro-data-table .ant-table-cell:has(.ro-table-editableCell) .ro-table-editableCell .ant-input-affix-wrapper input {
    height: 28px !important;
    line-height: 28px !important;
  }

  .ro-data-table .ant-table-cell:has(.ro-table-editableCell) .ro-table-editableCell .ant-select {
    border: 1px solid #d9d9d9 !important;
  }

  .ant-input-wrapper.ant-input-group .ant-input-affix-wrapper {
    border-color: #d9d9d9 !important;
  }

  .ro-data-table-td-help {
    margin-top: -12px;
    font-size: 12px;
    padding-left: 5px;
  }

  .pnlNext.pet{
    display: flex;
    width: 100%;
    justify-content: space-between;
    .petIcons{
      display: flex; 
      justify-content: space-around;
      align-items: center;
      width: 225px;

      .desc{padding-left:8px}
    }
  }
}
</style>