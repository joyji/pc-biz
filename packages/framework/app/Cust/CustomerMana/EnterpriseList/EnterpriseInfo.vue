<template>
  <component :is='_renderEnterpriseInfo'></component>
</template>

<script lang="jsx" setup> 
import {DetailInfo, Button,Icon, DatePicker,DataTablePicker,InputSearch} from "@amix/components"
import BankAccountsList  from'../RelationPages/BankAccountsList.vue'
import ContactsTabs  from'../RelationPages/Enterprise/ContactsTabs/index.vue'
import CapitalStructure  from'../RelationPages/CapitalStructure.vue'
import EnterpriseRelated  from'../RelationPages/EnterpriseRelated.vue'
import FinancialReports  from'../RelationPages/FinancialReports.vue'
import QualsMaterials  from'../RelationPages/QualsMaterials.vue'
import SpecialEvent  from'../RelationPages/SpecialEvent.vue'
import CustomerChangeList from '../RelationPages/Enterprise/CustomerChangeList.vue'

import {validateIDCard,desensitizationName,desensitizationNo} from '@/utils/functions'
import { nextTick,ref } from 'vue'
import { Tooltip } from 'ant-design-vue'

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  param : Object,
  refreshTable:Function
})
const state = reactive({
  id: props.param.id,
  custName: '',
  custId: '',
  relationId: '',
  hasInit: false,
  dataStatus:'',
  readOnly:props.param.readOnly,
  legalName:'',
  legalIdNo:'',
  legalCellphoneNo:'',
  datdaStatus1:'',
  invoiceCustName:'',
  taxNo:'',
  taxQualification:'',
  openingBank:'',
  bankAccountNo:'',
  invoiceAddress:'',
  invoiceTelephone:''
})
insThis.roId = props.id

const linkStyle={display: 'flex',alignItems: 'center',height: '32px'};


const formReady = (voinfo) =>{
  insThis.voinfo=voinfo
  insThis.voinfo.setValue('custCode', state.custId)
  /*银行账户信息 */
  insThis.voinfo.setGroupTemplate("0004", () => {
    return <BankAccountsList param= {{custId:state.relationId,id:props.param.id,readOnly:state.readOnly,custName:insThis.voinfo.getValue('custName')}}/>
  });
  /* 联系人信息*/
  insThis.voinfo.setGroupTemplate("0005", () => {
    return <ContactsTabs param={{customerChangeListRefresh:customerChangeListRefresh,custId:state.relationId,readOnly:state.readOnly,ownId:insThis.voinfo.getValue('userCode'),getCustCategory:getCustCategory}} />
  });
  /*关联企业 */
  insThis.voinfo.setGroupTemplate("0006", () => {
    return <EnterpriseRelated  param= {{...props.param, readOnly: state.readOnly}}/>
  });
  /*股本结构 */
  insThis.voinfo.setGroupTemplate("0007", () => {
    return <CapitalStructure   param= {{...props.param, readOnly: state.readOnly}}/>
  });
  /*财务报表 */
  insThis.voinfo.setGroupTemplate("0008", () => {
    return <FinancialReports   param= {{...props.param, readOnly: state.readOnly}}/>
  });
  /*资质文件 */
  insThis.voinfo.setGroupTemplate("0009", () => {
    return <QualsMaterials  param= {{id:props.param.id,customerType:'ent',custName:insThis.voinfo.getValue('custName'),readOnly:state.readOnly}}/>
  });
  /*特殊事项 */
  insThis.voinfo.setGroupTemplate("0010", () => {
    return <SpecialEvent   param= {{...props.param, readOnly: state.readOnly}}/>
  });
  /*历史记录 */
  insThis.voinfo.setGroupTemplate('0011',() => {
    return <CustomerChangeList   ref={instance => insThis.customerChangeList = instance} param= {{...props.param, readOnly: state.readOnly}}/>
  })
  if (props.param.customerChangeKey) {
    props.param.customerChangeKey.forEach(item => {
      insThis.voinfo.setItemClass(item,'ro-item-warn')
      // insThis.voinfo.setItemTemplate(item,(text)=>{
      //   console.log(text);
      //   if(text) {
      //     return <Input disabled="true" style={{color: "red", fontSize: "16px"}} value={text}/>
      //   } else {
      //     return <div></div>
      //   }
      // })
    })
  }

  insThis.voinfo.addValidate('checkCustIndCategory',  (value, object) => {
    return new Promise((resolve, reject) => {
      if (value === 'J') {
        if (object["innerIndustry"] !== 'FinancialInstitutions' && object["innerIndustry"] !== 'RegionalFinanOrganizations') {
          resolve({
            passed: false,
            message: "客户行业请选择金融机构或地方金融组织",
          });
        } else {
          resolve({ passed: true });
        }
      }else{
        resolve({ passed: true });
      }
    })
  })
  insThis.voinfo.addValidate('checkRegCapAmt',  (value, object) => {
    return new Promise((resolve, reject) => {
      const reg = new RegExp(`^([1-9][0-9]*)?$`);
      if(!value){
        resolve({ passed: true });

      }
      if(value && value >= 10000 && value < 100000000000){
        resolve({ passed: true });
      }else{
        resolve({
          passed: false,
          message: "注册资本不能小于1万，且小数点前不能超过7位",
        });
      }
    })
  })


  insThis.voinfo.addValidate("checkCustCertificateNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if (object["custCertificateType"] === 'document_type16') {
        if (value &&  value.length == 18  && /^[A-Z0-9]/.test(value)) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "请输入正确18位统一社会信用代码(大写字符加数字)",
          });
        }
      } else if (object["custCertificateType"] === 'document_type15') {
        if (value &&  value.length >= 50 || !/^[A-Za-z0-9]+$/.test(value)) {
          resolve({
            passed: false,
            message: "其他证件编号不得超过50位且不能包含特殊字符",
          });
        } else {
          resolve({ passed: true });
        }
      } else {
        resolve({ passed: true });
      }
    });
  })
  insThis.voinfo.addValidate("checkLegalldNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if(!value){
        resolve({ passed: true });
      } else if (object["legalIdType"] === 'document_type1') {
        if(validateIDCard(value)){
          resolve({ passed: true });
        }else{
          resolve({
            passed: false,
            message: "请输入18位正确的公民身份证号码",
          });
        }
      } else if (object["legalIdType"] === 'document_type.6') {
        if (value &&  value.length > 12) {
          resolve({
            passed: false,
            message: "护照号码不得超过12位",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (object["legalIdType"] === 'document_type7') {
        if (value && value.length === 9 && (value.substr(0,1) === 'H' || value.substr(0,1) ==='M')
          && /^[0-9]*$/.test(value.substr(2, 7)) && (/^[0-9]*$/.test(value.substr(1, 1)) || value.substr(1, 1) === 'A')) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "必须为9位，HA/MA/H/M开头，后面数字",
          });
        }
      } else if (object["legalIdType"] === 'document_type8') {
        if (value.length !== 8 || !/^[0-9]*$/.test(value)) {
          resolve({
            passed: false,
            message: "台湾居民往来大陆通行证错误",
          });
        } else {
          resolve({ passed: true });
        }
      } else {
        resolve({ passed: true });
      }
    });
  })
  insThis.voinfo.addValidate("checkActualIdNo", (value, object) => {
    return new Promise((resolve, reject) => {
      if (object["actualIdType"] === 'document_type1') {
        if(validateIDCard(value)){
          resolve({ passed: true });
        }else{
          resolve({
            passed: false,
            message: "请输入18位正确的公民身份证号码",
          });
        }
      } else if (object["actualIdType"]  === 'document_type.6') {
        if (value &&  value.length > 12) {
          resolve({
            passed: false,
            message: "护照号码不得超过12位",
          });
        } else {
          resolve({ passed: true });
        }
      } else if (object["actualIdType"]  === 'document_type7') {
        if (value && value.length === 9 && (value.substr(0,1) === 'H' || value.substr(0,1) ==='M')
          && /^[0-9]*$/.test(value.substr(2, 7)) && (/^[0-9]*$/.test(value.substr(1, 1)) || value.substr(1, 1) === 'A')) {
          resolve({ passed: true });
        } else {
          resolve({
            passed: false,
            message: "必须为9位，HA/MA/H/M开头，后面数字",
          });
        }
      } else if (object["actualIdType"]  === 'document_type8') {
        if (value.length !== 8 || !/^[0-9]*$/.test(value)) {
          resolve({
            passed: false,
            message: "台湾居民往来大陆通行证错误",
          });
        } else {
          resolve({ passed: true });
        }
      } else {
        resolve({ passed: true });
      }
    });
  })

  insThis.voinfo.setItemTemplate('establishDate',(text)=>{
    return <DatePicker value = {text} disabledDate={disabledDate} disabled ={state.readOnly}/>
  })
  // insThis.voinfo.hiddenItemLabel('bankAccountsInfo',true)
  // insThis.voinfo.hiddenItemLabel('contactsInfo',true)
  // insThis.voinfo.hiddenItemLabel('enterpriseRelated',true)
  // insThis.voinfo.hiddenItemLabel('capitalStructure',true)
  // insThis.voinfo.hiddenItemLabel('financialReports',true)
  // insThis.voinfo.hiddenItemLabel('qualsMaterials',true)
  // insThis.voinfo.hiddenItemLabel('specialEvent',true)
  // insThis.voinfo.hiddenItemLabel('hisRecord',true)



  insThis.innerSubIndustryDictItems = insThis.voinfo.getDictItems('innerSubIndustry')
  insThis.custIndCategoryDictItems = insThis.voinfo.getDictItems('custIndCategory')
  insThis.indCategoryMajorDictItems = insThis.voinfo.getDictItems('indCategoryMajor')
  insThis.counterpartyMajorDictItems = insThis.voinfo.getDictItems('counterpartyMajor')

  if(!state.readOnly){
    // insThis.voinfo.setItemNotes('custName', () => {
    // //只读：disabled={state.readOnly}
    //   return (
    //       <a style={linkStyle} onClick= {startEnterpriseInfoChangeFlow}>修改</a>
    //   )
    // })

  }

}
const disabledDate = (current) => {
  return current && current > dayjs().endOf("day").subtract(0, "day");
};
const getRemoteData = (value) =>{
  return new Promise((resolve,reject)=>{
    _this.$rest.post('/qcc/getQccInfoByApiCode886',{
      custName:value,
      dictCode:'050503'
    },undefined,'cust').then(res=>{
      if(res.code==='00000000'){
        resolve(res.data)
      }
    })
  })
}

const customerChangeListRefresh = () => {
  insThis.customerChangeList.tableRefresh();
}

const initBusinessEntCustType = () => {
  const value = insThis.voinfo.getValue("businessEntCustType");
  let checkboxDict = insThis.voinfo.getDictItems('custCategory')
  if(value){
    insThis.voinfo.setItemTemplate('custCategory',(text,record)=>{
      return (
        <CheckBox optionDisabled={value.split(',')} options = {checkboxDict} value={text}></CheckBox>
      )
    })
  }
}

const initBusinessSuppType = () => {
  const businessSuppType = insThis.voinfo.getValue("businessSuppType");
  let checkboxDict = insThis.voinfo.getDictItems('suppType')
  if(businessSuppType){
    insThis.voinfo.setItemTemplate('suppType',(text,record)=>{
      return (
        <CheckBox optionDisabled={businessSuppType.split(',')} options = {checkboxDict} value={text}></CheckBox>
      )
    })
  }
}

const startEnterpriseInfoChangeFlow = () => {
  _this.$openLoading()
  insThis.voinfo.invoke('startEnterpriseInfoChangeFlow', insThis.voinfo.getData())
    .then((res) => {
      _this.$closeLoading()
      _this.$flexTabs.open('客户名称变更流程', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfoChangeProcessor', {
        record: {taskId: res.taskId,
          taskName:res.taskName,
          taskDefKey: res.taskDefKey},
        preId: _this.$param().__id
      });
    })
    .catch(e => {
      _this.$closeLoading()
      _this.$Modal.error({
        title:'错误提示',
        content:e.message
      })
    })
}
const updateInvoiceCustName =(value) =>{
  insThis.voinfo.setValue('invoiceCustName', value);

}
const orgTypeOnchange =(value)=>{
  if('Individual' === value){
    insThis.voinfo.setValue('counterpartyMajor','A')

  }else(
    insThis.voinfo.setValue('counterpartyMajor','B')
  )
}
const innerSubIndustryOnchange =(value)=>{
  if('1302' == value && insThis.voinfo.getValue('innerIndustry') === 'Education'){
    insThis.voinfo.setValue('counterpartyMajor','C')
  }else if(insThis.voinfo.getValue('innerIndustry') === 'FinancialInstitutions'&&'1801' === value || '1804' === value || '1805'  === value ||'1806' === value || '1807'  === value ||'1808' === value ){
    insThis.voinfo.setValue('counterpartyMajor','D')
    insThis.voinfo.setValue('counterpartyMedium','D01')
    if('1801' === value){
      insThis.voinfo.setValue('counterpartyMinor','D0105')
    }else if ('1804' === value){
      insThis.voinfo.setValue('counterpartyMinor','D0101')

    }else if ('1805'  === value){
      insThis.voinfo.setValue('counterpartyMinor','D0102')

    }else if ('1806' === value){
      insThis.voinfo.setValue('counterpartyMinor','D0103')

    }else if ('1807' === value){
      insThis.voinfo.setValue('counterpartyMinor','D0104')

    }else if ('1808' === value){
      insThis.voinfo.setValue('counterpartyMinor','D0106')

    }
  }else if(insThis.voinfo.getValue('innerIndustry') === 'FinancialInstitutions'&&'1802' === value || '1803' === value || '1809'  === value ){
    if('1802' === value){
      insThis.voinfo.setValue('counterpartyMedium','D03')
      insThis.voinfo.setValue('counterpartyMinor','D0301')
    }else if ('1803' === value){
      insThis.voinfo.setValue('counterpartyMedium','D04')
      insThis.voinfo.setValue('counterpartyMinor','D0401')
    }else if ('1809'  === value){
      insThis.voinfo.setValue('counterpartyMedium','D02')
      insThis.voinfo.setValue('counterpartyMinor','D0201')
    }
  }else if(insThis.voinfo.getValue('innerIndustry') === 'RegionalFinanOrganizations'){
    if(value === '1901'){
      insThis.voinfo.setValue('counterpartyMedium','E01')
      insThis.voinfo.setValue('counterpartyMinor','E0101')
    }else if (value === '1902'){
      insThis.voinfo.setValue('counterpartyMedium','E02')
      insThis.voinfo.setValue('counterpartyMinor','E0201')
    }else if (value === '1903'){
      insThis.voinfo.setValue('counterpartyMedium','E03')
      insThis.voinfo.setValue('counterpartyMinor','E0301')
    }else if (value === '1904'){
      insThis.voinfo.setValue('counterpartyMedium','E04')
      insThis.voinfo.setValue('counterpartyMinor','E0401')
    }else if (value === '1905'){
      insThis.voinfo.setValue('counterpartyMedium','E05')
      insThis.voinfo.setValue('counterpartyMinor','E0501')
    }else if (value === '1906'){
      insThis.voinfo.setValue('counterpartyMedium','E06')
      insThis.voinfo.setValue('counterpartyMinor','E0601')
    }else if (value === '1907'){
      insThis.voinfo.setValue('counterpartyMedium','E07')
      insThis.voinfo.setValue('counterpartyMinor','E0701')
    }

  }else{
    insThis.voinfo.setValue('counterpartyMajor','B')
  }
}
const initOrg = () => {
  insThis.voinfo.invoke('initOrg', insThis.voinfo.getData()).then(response => {
    console.log(response);
    if (response) {
      insThis.voinfo.setValue('orgIdVirName', response)
    }
  })
}

const taxQualificationOnchange = (value) => {
  //客户类型勾选承租人，开票信息中纳税人类别为一般纳税人时，【开票地址、开票电话、开户账号】必填，开户行非必填，均不校验输入格式；
  // 若为非一般纳税人时，【开票地址、开票电话、开户行、开户账号】非必填，均不校验输入格式；
  let custCategory = insThis.voinfo.getValue('custCategory');
  if (custCategory !== null && custCategory !== undefined && custCategory.indexOf('cust_type.cust') !== -1) {
    if (value === 'GeneralTaxpayer') {
      insThis.voinfo.setItemRequired('invoiceAddress', true);
      insThis.voinfo.setItemRequired('invoiceTelephone', true);
      insThis.voinfo.setItemRequired('bankAccountNo', true);
    } else {
      insThis.voinfo.setItemRequired('invoiceAddress', false);
      insThis.voinfo.setItemRequired('invoiceTelephone', false);
      insThis.voinfo.setItemRequired('bankAccountNo', false);
      insThis.voinfo.setItemRequired('openingBank', false);
    }
  }else {
    insThis.voinfo.setItemRequired('openingBank', false);
    insThis.voinfo.setItemRequired('bankAccountNo', false);
    insThis.voinfo.setItemRequired('invoiceAddress', false);
    insThis.voinfo.setItemRequired('invoiceTelephone', false);
  }
}

const initTax = () =>{
  let custCategory = insThis.voinfo.getValue('custCategory');
  let taxQualification = insThis.voinfo.getValue('taxQualification');
  if (custCategory !== null && custCategory !== undefined && custCategory.indexOf('cust_type.cust') !== -1) {
    if (taxQualification === 'GeneralTaxpayer') {
      insThis.voinfo.setItemRequired('invoiceAddress', true);
      insThis.voinfo.setItemRequired('invoiceTelephone', true);
      insThis.voinfo.setItemRequired('bankAccountNo', true);
    } else {
      insThis.voinfo.setItemRequired('invoiceAddress', false);
      insThis.voinfo.setItemRequired('invoiceTelephone', false);
      insThis.voinfo.setItemRequired('bankAccountNo', false);
      insThis.voinfo.setItemRequired('openingBank', false);
    }
  } else {
    insThis.voinfo.setItemRequired('openingBank', false);
    insThis.voinfo.setItemRequired('bankAccountNo', false);
    insThis.voinfo.setItemRequired('invoiceAddress', false);
    insThis.voinfo.setItemRequired('invoiceTelephone', false);
  }
}

let channelManagerDict = []
const dataReady = (voinfo) => {
  insThis.voinfo = voinfo
  state.legalName = insThis.voinfo.getValue("legalName")
  state.legalIdNo = insThis.voinfo.getValue("legalIdNo")
  state.custName = insThis.voinfo.getValue('custName')
  state.legalCellphoneNo = insThis.voinfo.getValue("legalCellphoneNo")
  //开票对象
  state.invoiceCustName = insThis.voinfo.getValue('invoiceCustName')
  //纳税人识别号
  state.taxNo = insThis.voinfo.getValue('taxNo')
  //纳税人类别
  state.taxQualification = insThis.voinfo.getValue('taxQualification')
  //开户行
  state.openingBank = insThis.voinfo.getValue('openingBank')
  //开户账号
  state.bankAccountNo = insThis.voinfo.getValue('bankAccountNo')
  //开票地址
  state.invoiceAddress = insThis.voinfo.getValue('invoiceAddress')
  //开票电话
  state.invoiceTelephone = insThis.voinfo.getValue('invoiceTelephone')
  //数据状态
  state.datdaStatus1 = insThis.voinfo.getValue('dataStatus')


  insThis.voinfo.setItemOnChange('custName', (value) => updateInvoiceCustName(value));
  insThis.voinfo.setItemOnChange('custCategory', (value) => updateInfoStyleByCustCategory(value));
  insThis.voinfo.setItemOnChange('userCode', (value) => updateInfoDataByOwnId(value));
  insThis.voinfo.setItemOnChange('custCertificateType', (value) => initcustCertificateNovalidate(value));
  insThis.voinfo.setItemOnChange('innerIndustry', (value) => initDictByInnerIndustry(value));//内部行业
  insThis.voinfo.setItemOnChange('innerSubIndustry', (value) => innerSubIndustryOnchange(value));//内部子行业
  insThis.voinfo.setItemOnChange('custCertificateNo', (value) => initOrgType(value));
  insThis.voinfo.setItemOnChange('isClique', (value) => initIsClique(value));
  insThis.voinfo.setItemOnChange('custIndCategory', (value) => initIndCategoryMajor(value));//客户所属行业门类
  insThis.voinfo.setItemOnChange('indCategoryMajor', (value) => initIndCategoryMedium(value));//行业门类大类
  insThis.voinfo.setItemOnChange('indCategoryMedium', (value) => initIndCategoryMinor(value));//行业门类中类
  insThis.voinfo.setItemOnChange('counterpartyMajor', (value) => initCounterpartyMediumOnchange(value));//交易对手大类（监管报送)
  insThis.voinfo.setItemOnChange('counterpartyMedium', (value) => initCounterpartyMinorOnChange(value));//交易对手中类（监管报送)
  insThis.voinfo.setItemOnChange('regAddressDetail', (value) => initRegAddressDetail(value));
  insThis.voinfo.setItemOnChange('orgType', (value) => orgTypeOnchange(value))
  insThis.voinfo.setItemOnChange('taxQualification', (value) => taxQualificationOnchange(value))

  // || insThis.voinfo.getValue("dataStatus") === 'INACTIVE'
  if (props.param.QCCFlag) {
    getCustInfoFromQCC()
  }
  initIndCategoryMajor1(insThis.voinfo.getValue('custIndCategory'))
  updateInfoStyleByCustCategory(insThis.voinfo.getValue('custCategory'));
  initcustCertificateNovalidate(insThis.voinfo.getValue('custCertificateType'));
  initIsClique(insThis.voinfo.getValue('isClique'))
  initOrgType(insThis.voinfo.getValue('custCertificateNo'))
  // initCounterpartyMedium(insThis.voinfo.getValue('counterpartyMajor'))
  // initCounterpartyMinor(insThis.voinfo.getValue('counterpartyMedium'))
  initOrg()
  initTax()
  if ('ACTIVE' === insThis.voinfo.getValue('dataStatus')) {
    insThis.voinfo.setValueReadonly('custCertificateType', true);
    insThis.voinfo.setValueReadonly('custCertificateNo', true);
    insThis.voinfo.setValueReadonly('userCode', true);
  }
  let channelManager = insThis.voinfo.getValue('channelManager')
  insThis.voinfo.invoke('getUser', { userId: insThis.voinfo.getValue('userCode') }).then((data) => {
    if (data) {
      let userCodeDict = []
      userCodeDict.push({
        code: insThis.voinfo.getValue('userCode'),
        name: data.data.name
      })
      insThis.voinfo.setItemDict('userCode', userCodeDict)
    }
  })

  if (!state.readOnly) {  //  渠道经理根据当前登陆人确定对应的数据下拉
    insThis.voinfo.setValue('channelManager', '')
    const roles = _this.$cache.getUser().roles;
    let flag = false
    if (roles) {
      roles.forEach(function(item, index, array) {
        if (item.code === 'R0302') flag = true
      })
    }
    if (flag) {//厂商经理
      channelManagerDict = []
      channelManagerDict.push({
        code: _this.$cache.getUser().id,
        name: _this.$cache.getUser().name
      })
      insThis.voinfo.setItemDict('channelManager', channelManagerDict)
      insThis.voinfo.setValue('channelManager', _this.$cache.getUser().id);
      initChanegManage()

    } else {//非厂商经理
      insThis.voinfo.invoke('getUser', { userId: insThis.voinfo.getValue('userCode') }).then((data) => {
        let fg = false
        data.data.roleIdList.forEach((roleId) => {
          if (roleId === 'R0302') fg = true
        })
        if (fg) {
          channelManagerDict = []
          channelManagerDict.push({
            code: insThis.voinfo.getValue('userCode'),
            name: data.data.name
          })
          insThis.voinfo.setItemDict('channelManager', channelManagerDict)
          insThis.voinfo.setValue('channelManager', insThis.voinfo.getValue('userCode'));
          initChanegManage()

        } else {
          insThis.voinfo.invoke('getUserList').then((data) => {
            if (data) {
              channelManagerDict = []
              data.forEach((item, index, array) => {
                //  const fullOrgName =  item.org.fullName.split('/')
                // const orgName = fullOrgName[fullOrgName.length-2] + '/'+fullOrgName[fullOrgName.length-1]
                const orgName = item.org && item.org.fullName

                channelManagerDict.push({
                  code: item.id,
                  name: item.name + '(' + orgName + ')',
                })
              })
              insThis.voinfo.setItemDict('channelManager', channelManagerDict)
              insThis.voinfo.setValue('channelManager', channelManager)
              initChanegManage()

            }
          })
        }
      })
    }
  } else {
    insThis.voinfo.invoke('getUser', { userId: insThis.voinfo.getValue('channelManager') }).then((data) => {
      if (data) {
        let channelManagerDict = []
        channelManagerDict.push({
          code: insThis.voinfo.getValue('channelManager'),
          name: data.data.name
        })
        insThis.voinfo.setItemDict('channelManager', channelManagerDict)
        insThis.voinfo.setValue('channelManager', channelManager)
        initChanegManage()

      }
    })
  }
  if (!state.readOnly) {
    insThis.voinfo.setItemSuffix('legalName', () => {
      return (
        <DataTablePicker
          dataFormId="cust-custInd_Picker"
          pageSize={10}
          dataReady={legDataReady}
          title='请选择法定代表人'
          onOk={(e, row) => {
            if (row) {
              insThis.voinfo.setData({
                legalId: row.id,
                legalName: row.custName,
                legalIdType: row.custCertificateType,
                legalIdNo: row.custCertificateNo,
                legalCellphoneNo: row.telephoneNo
              });
              state.legalNameForSelect = row.custName
            }
          }}
        />
      );
    });
    insThis.voinfo.setItemSuffix('actualName', () => {
      return (
        <DataTablePicker
          dataFormId="cust-custInd_Picker2"
          pageSize={10}
          formReady={actuFormReady}
          dataReady={actuDataReady}
          title='请选择实控人'
          params={{ custCategory: 'cust_type.relcontroller' }}
          onOk={(e, row) => {
            row && insThis.voinfo.setData({
              actualId: row.id,
              actualName: row.custName,
              actualIdType: row.custCertificateType,
              actualIdNo: row.custCertificateNo,
              actualCellphoneNo: row.telephoneNo
            });
          }}
        />
      );
    });

    insThis.voinfo.setItemSuffix('cliqueCustName', () => {
      return (
        <DataTablePicker
          dataFormId="cust-custEnt_Picker"
          dataReady={CliDataReady}
          pageSize={10}
          title='客户列表'
          onOk={(e, row) => {
            row && insThis.voinfo.setData({
              cliqueCustName: row.custName,
              cliqueCustCode: row.custCode
            });
          }}
        />
      );
    });
  }


  insThis.voinfo.setItemDict('custIndCategory', insThis.custIndCategoryDictItems.filter(item => item.code.length === 1))
  if (!state.readOnly) insThis.voinfo.setItemDict('indCategoryMedium', insThis.indCategoryMajorDictItems.filter(item => item.code.length === 4 && item.code.indexOf(insThis.voinfo.getValue('custIndCategory')) !== -1))
  if (!state.readOnly) insThis.voinfo.setItemDict('indCategoryMinor', insThis.indCategoryMajorDictItems.filter(item => item.code.length === 5 && item.code.indexOf(insThis.voinfo.getValue('indCategoryMedium')) !== -1))
  insThis.voinfo.setItemDict('counterpartyMajor', insThis.counterpartyMajorDictItems.filter(item => item.code.length === 1))


  const styleObj = { fontSize: '18px', color: 'blue', verticalAlign: 'middle', cursor: 'default', marginLeft: '4px' };
  const arr1 = ['innerIndustry', 'innerSubIndustry', 'counterpartyMajor', 'counterpartyMedium', 'counterpartyMinor'];
  arr1.forEach(item => {
    insThis.voinfo.setItemLabelSuffix(item, <Icon type='yg-jian' style={styleObj}></Icon>)
  })

  const arr2 = ['custName', 'custCertificateNo', 'legalName', 'legalIdNo', 'actualIdNo', 'custCode', 'orgType', 'middleSignCode', 'custScale',
    'establishDate', 'bizLicenseExpireDate', 'economicType', 'custIndCategory', 'indCategoryMajor', 'indCategoryMedium', 'indCategoryMinor', 'country', 'telephoneNo',
    'regCapCurrency', 'regCapAmt', 'regAddressDetail', 'bizAddressDetail', 'bizScope', 'invoiceTelephone'
  ];
  arr2.forEach(item => {
    insThis.voinfo.setItemLabelSuffix(item, <Icon type='jy-zheng' style={styleObj}></Icon>)
  })

  //经济类型（监管报送)
  let msg =
    <div>（1）国有控股企业：指在企业的全部资本中，国家资本股本占较高比例，并且由国家实际控制的企业。包括绝对控股企业和相对控股企业。国有绝对控股企业是指国家资本比例大于50%（含50%）的企业，包含未经改制的国有企业。国有相对控股企业是指国家资本比例不足50%，但相对高于企业中的其他经济成分所占比例的企业（相对控股），或者虽不大于其他经济成份，但根据协议规定，由国家拥有实际控制权的企业（协议控制）。<br />
      （2）集体控股企业：指集体所有制企业，是财产属于劳动群众集体所有、实行共同劳动、在分配方式上以按劳分配为主体的社会主义经济组织。
      集体经济是指资产归公民集体所有的经济成分。<br />
      （3）私人控股企业：是指资产归我国内地公民私人所有的经济成分。<br />
      （4）港澳台商控股企业：是指资产归港澳台商所有的经济成分。<br />
      （5）外商控股企业：是指资产归外商所有的经济成分。<br />
      采用《关于统计上对公有和非公有控股经济的分类办法》（国统字〔2005〕79 号）标准。</div>
  insThis.voinfo.setItemLabelSuffix('economicTypeSupervision',
    <><Icon type='yg-jian' style={styleObj}></Icon>
      <Tooltip title={msg} placement={'right'}>
        <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
      </Tooltip>
    </>
  )

  //是否科技型企业
  let msg2 = <div>科技型企业指同时符合以下五项条件中任何三项条件的企业：<br />
    （1）企业主要从事技术开发、技术转让、技术咨询、技术服务、技术检测，或高新技术产品（服务）的研发、生产、经营等科技与创新活动；<br />
    （2）企业直接从事研究开发的科技人员占职工总数的比例不低于5%；<br />
    （3）企业技术性收入和高新技术产品（服务）的销售收入之和占企业销售总收入的比例不低于30%； <br />
    （4）企业年度研究开发费用占销售收入总额的比例不低于3%； <br />
    （5）企业拥有专利权、著作权、集成电路布图设计权、植物新品种权等知识产权，或掌握专有技术 <br /></div>
  insThis.voinfo.setItemLabelSuffix('isTechnologicalEnterprise',
    <><Icon type='yg-jian' style={styleObj}></Icon>
      <Tooltip title={msg2} placement={'right'}>
        <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
      </Tooltip>
    </>
  )

  //是否集团型客户
  insThis.voinfo.setItemLabelSuffix('isClique',
    <><Icon type='yg-jian' style={styleObj}></Icon>
      <Tooltip title={'相互间具有控制与被控制关系的多个客户视作集团客户。'} placement={'right'}>
        <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
      </Tooltip>
    </>
  )


  if (!state.readOnly) insThis.voinfo.setValue('invoiceCustName', insThis.voinfo.getValue('custName'))
  if (!state.readOnly) insThis.voinfo.setValue('taxNo', insThis.voinfo.getValue('custCertificateNo'))

  if (!state.readOnly) {
    insThis.voinfo.setItemNotes('bizLicenseExpireDate', () => {
      return <a style={linkStyle} onClick={initBizLicenseExpireDate}>长期有效</a>
    });
    insThis.voinfo.setItemNotes('bizAddressDetail', () => {
      return <a style={linkStyle} onClick={copyRegAddressDetail}>获取注册地址</a>
    });
  }
  insThis.voinfo.setItemNotes('custScale', () => {
    return <a style={linkStyle} onClick={() => openCustScale()}>标准</a>
  });

  initBusinessEntCustType();
  initBusinessSuppType();
  initStyle();
  insThis.voinfo.setItemDict('country', insThis.voinfo.getDictItems('country').filter(item => 'CHN' === item.code))
}
const copyRegAddressDetail = () => {
  insThis.voinfo.setValue('bizAddressDetail', insThis.voinfo.getValue('regAddressDetail'))
}
const initChanegManage = () => {
  if (insThis.voinfo.getValue('dataStatus') === 'ACTIVE' && insThis.voinfo.getValue('channelManager')) {
    insThis.voinfo.setValueReadonly('channelManager', true)
  } else {
    insThis.voinfo.setValueReadonly('channelManager', false)

  }
}
const dataReady1 = (voList) => {
  insThis.voList = voList
  insThis.voList.getData().forEach(element => {
    element.pvccod = element.pvccod + '0000'
  });
  //省份
  insThis.pvccodDictItems = insThis.voList.getColumnDict('pvccod')
  const pvccodDictItems1 = insThis.pvccodDictItems.filter(item => item.sortCode.length == 2)
  insThis.voList.setColumnDict('pvccod', pvccodDictItems1)
  //城市
  insThis.ctycodDictItems = insThis.voList.getColumnDict('ctycod')
  const ctycodDictItems1 = insThis.pvccodDictItems.filter(item => item.sortCode.length == 4 || item.code != '110000' || item.code != '120000' || item.code != '310000' || item.code != '500000')
  insThis.voList.setColumnDict('ctycod', ctycodDictItems1)

}
const CliDataReady = (cliVoList) => {
  insThis.cliVoList = cliVoList;
  insThis.cliVoList.setColumnVisible('orgIdVirName', false)
  insThis.cliVoList.setColumnVisible('userCodeVirName', false)
  insThis.cliVoList.setColumnVisible('orgId', false)
  insThis.cliVoList.setColumnVisible('userCode', false)


}

const renderCustNameValue = (pre, pro, value) => {
  let renderValue = '';
  if (value.length <= pre + pro) {
    renderValue = value
  } else {
    renderValue = value.substr(0, pre) + '*' + value.substr(value.length - pro)
  }
  return renderValue;
}
const actuFormReady = (actVolist) => {

}
const actuDataReady = (actVolist) => {
  actVolist.setColumnTemplate('custName', (text, item) => {
    return desensitizationName(text)
  })
  actVolist.setColumnTemplate('custCertificateNo', (text, item) => {
    if (item.custCertificateType === 'document_type1') {
      return (<span>{desensitizationNo(4, 4, text)}</span>)
    } else {
      return (<span>{desensitizationNo(2, 2, text)}</span>)
    }
  })
  actVolist.setColumnTemplate('telephoneNo', (text, item) => {
    if (item.telephoneNo) {
      return (<span>{desensitizationNo(4, 4, text)}</span>)
    }

  })
}
const legDataReady = (legVoList) => {

  legVoList.setColumnTemplate('custName', (text, item) => {
    return desensitizationName(text)
  })
  legVoList.setColumnTemplate('custCertificateNo', (text, item) => {
    if (item.custCertificateType === 'document_type1') {
      return (<span>{desensitizationNo(4, 4, text)}</span>)
    } else {
      return (<span>{desensitizationNo(2, 2, text)}</span>)
    }
  })
  legVoList.setColumnTemplate('telephoneNo', (text, item) => {
    if (item.telephoneNo) {
      return (<span>{desensitizationNo(4, 4, text)}</span>)
    }

  })
}

const initStyle = () => {
  const roles = _this.$cache.getUser().roles;
  let flag = false
  if (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0205' || item.code === 'R0203' || item.code === 'R0302' || item.code === 'R0202' || item.code === 'R0504' || item.code === 'R0502' || item.code === 'R0503' || item.code === 'R0514' || item.code === 'R0501') flag = true
    })
  }
  if (props.param.authCheck && !state.readOnly && flag == true) {

    insThis.voinfo.invoke('authCheck', insThis.voinfo.getData()).then(flag => {
      if ('1' === flag) {
        insThis.voinfo.setItemNotes('custName', null)
        initOpenBank()
        initCustSelect()
      } else if ('2' === flag) {
        insThis.voinfo.setItemNotes('custName', () => {
          return <a style={linkStyle} onClick={startEnterpriseInfoChangeFlow}>修改</a>
        })
        insThis.voinfo.setValueReadonly('custName', true)
        insThis.voinfo.setValueReadonly('taxQualification', true)
        insThis.voinfo.setValueReadonly('openingBank', true)
        insThis.voinfo.setValueReadonly('bankAccountNo', true)
        insThis.voinfo.setValueReadonly('invoiceAddress', true)
        insThis.voinfo.setValueReadonly('invoiceTelephone', true)
      } else if ('3' === flag) {
        // initCustSelect()
        insThis.voinfo.setItemNotes('custName', null)
        insThis.voinfo.setValueReadonly('custName', true)
        insThis.voinfo.setValueReadonly('taxQualification', true)
        insThis.voinfo.setValueReadonly('openingBank', true)
        insThis.voinfo.setValueReadonly('bankAccountNo', true)
        insThis.voinfo.setValueReadonly('invoiceAddress', true)
        insThis.voinfo.setValueReadonly('invoiceTelephone', true)
      } else if ('4' === flag) {
        insThis.voinfo.setItemNotes('custName', () => {
          return <a style={linkStyle} onClick={startEnterpriseInfoChangeFlow}>修改</a>
        })
        insThis.voinfo.setValueReadonly('custName', true)
        insThis.voinfo.setValueReadonly('taxQualification', true)
        insThis.voinfo.setValueReadonly('openingBank', true)
        insThis.voinfo.setValueReadonly('bankAccountNo', true)
        insThis.voinfo.setValueReadonly('invoiceAddress', true)
        insThis.voinfo.setValueReadonly('invoiceTelephone', true)
      } else if ('5' === flag) {
        insThis.voinfo.setItemNotes('custName', () => {
          return <a style={linkStyle} onClick={startEnterpriseInfoChangeFlow}>修改</a>
        })
        insThis.voinfo.setValueReadonly('custName', true)
        insThis.voinfo.setValueReadonly('taxQualification', true)
        insThis.voinfo.setValueReadonly('openingBank', true)
        insThis.voinfo.setValueReadonly('bankAccountNo', true)
        insThis.voinfo.setValueReadonly('invoiceAddress', true)
        insThis.voinfo.setValueReadonly('invoiceTelephone', true)
      } else if ('6' === flag) {
        insThis.voinfo.setValueReadonly('custName', true)
        insThis.voinfo.setValueReadonly('taxQualification', true)
        insThis.voinfo.setValueReadonly('openingBank', true)
        insThis.voinfo.setValueReadonly('bankAccountNo', true)
        insThis.voinfo.setValueReadonly('invoiceAddress', true)
        insThis.voinfo.setValueReadonly('invoiceTelephone', true)
      } else if ('7' === flag) {
        insThis.voinfo.setValueReadonly('custName', false)
        insThis.voinfo.setValueReadonly('taxQualification', false)
        insThis.voinfo.setValueReadonly('openingBank', false)
        insThis.voinfo.setValueReadonly('bankAccountNo', false)
        insThis.voinfo.setValueReadonly('invoiceAddress', false)
        insThis.voinfo.setValueReadonly('invoiceTelephone', false)
        initCustSelect()
        initOpenBank()
      } else {
        // initCustSelect()
        insThis.voinfo.setItemNotes('custName', null)
        state.readOnly = true
      }
    });
  } else if (!props.param.readOnly) {
    insThis.voinfo.setItemNotes('custName', null)
    initCustSelect()
    initOpenBank()
  }
}
const initOpenBank = () => {
  insThis.voinfo.setItemSuffix('openingBank', () => {
    return (
      <DataTablePicker
        dataFormId="common-bankLine"
        pageSize={10}
        formReady={(volist) => volist.addTemplate([<div
          style={{ color: 'red' }}>若查询不到开户行信息，请联系系统管理员</div>])}
        dataReady={dataReady1}
        contextPath='config'
        openAdSearch={true}
        title='请选择开户行信息'
        showClearBtn={true}
        clear={() => {
          insThis.voinfo.setData({
            // bankType: row.bnknbr,//银行类型
            openingBank: null,//开户行
            // bankAccountNo:row.brdnbr,//联行号
            // regaddressdetail:row.pvccod+'0000',//省
            // regaddressdetail:row.ctycod,//省市
            // province:row.pvccod,//省
            // city:row.ctycod//市
          });
        }}
        onOk={(e, row) => {
          row && insThis.voinfo.setData({
            // bankType: row.bnknbr,//银行类型
            openingBank: row.whlnam,//开户行
            // bankAccountNo:row.brdnbr,//联行号
            // regaddressdetail:row.pvccod+'0000',//省
            // regaddressdetail:row.ctycod,//省市
            // province:row.pvccod,//省
            // city:row.ctycod//市
          });
          // insThis.voInfo.setItemBottomTip('regaddressdetail','省份：'+row.pvccod +'市区'+ row.ctycod)

        }}
      />
    );
  });
}
// 选中的用户名
const selectedUserName = ref('');
const initCustSelect = () => {
  /*
  insThis.voinfo.setItemTemplate('custName', (text) => {
    return <InputSelect
      value={text}
      onChange={(value) => {
        insThis.voinfo.setValue('custName', value)
      }}
      getRemoteData={getRemoteData}
      onBlur={() => {

        if (state.select) {
          state.select = false
        } else {
          insThis.voinfo.setValue('custName', state.custName)
        }

      }}
      onSelect={(record) => {
        state.select = true
        if (insThis.voinfo.getValue('custCertificateNo') !== record.creditCode) {
          _this.$Message.error('所选客户证件号码与现有客户证件号码不一致，请核验！')
          return;
        }
        state.custName = record.name
        insThis.voinfo.setValue('custName', record.name)
        insThis.voinfo.setValue('custCertificateNo', record.creditCode)
        insThis.voinfo.setValue('invoiceCustName', record.name)
        getCustInfoFromQCC();
      }}
    />
  })*/

  insThis.voinfo.setItemTemplate('custName',(text)=>{
    selectedUserName.value=text;
    return <InputSearch
      v-model={[selectedUserName.value, 'modelValue']}     // 双向绑定
      getRemote={getRemoteData}                            // 远程数据获取函数
      displayField={"name"}                                // 显示字段
      delay={200}                                          // 搜索延迟     
      onBlur={() => {
        if (state.select) {
          state.select = false
        } else {
          insThis.voinfo.setValue('custName', state.custName);
        }
      }}   
      onSelect={(record) => {
        state.select = true
        if (insThis.voinfo.getValue('custCertificateNo') !== record.creditCode) {
          _this.$Message.error('所选客户证件号码与现有客户证件号码不一致，请核验！')
          return;
        }
        state.custName = record.name
        insThis.voinfo.setValue('custName', record.name)
        insThis.voinfo.setValue('custCertificateNo', record.creditCode)
        insThis.voinfo.setValue('invoiceCustName', record.name)
        getCustInfoFromQCC();
      }}
    />
  })
}
//注册地址onChange
const initRegAddressDetail = (value) => {
  if (!state.readOnly) {
    const a = JSON.parse(value).nameAddress
    const b = JSON.parse(value).detailAddress
    a.replace(/\s+/g, '')
    //insThis.voinfo.setValue('invoiceAddress', a.replace(/\s+/g, '') + b.replace(/\s+/g, ''));//+JSON.parse(value).detailAddress
  }
}
const openCustScale = () => {
  _this.$flexTabs.open('客户规模标准', 'Cust/CustomerMana/EnterpriseList/CustInfoScaleStandard')
}

const initBizLicenseExpireDate = () => {
  insThis.voinfo.setValue('bizLicenseExpireDate', '2099-12-31')
}
const initIndCategoryMajor1 = (value) => {
  if (!state.readOnly) insThis.voinfo.setItemDict('indCategoryMajor', insThis.indCategoryMajorDictItems.filter(item => item.code.length === 3))
}
const initIndCategoryMajor = (value) => {
  if (!state.readOnly) insThis.voinfo.setItemDict('indCategoryMajor', insThis.indCategoryMajorDictItems.filter(item => item.code.length === 3 && item.code.indexOf(value) !== -1))
  insThis.voinfo.setValue('indCategoryMajor', undefined)
  insThis.voinfo.setValue('indCategoryMedium', undefined)
  insThis.voinfo.setValue('indCategoryMinor', undefined)
}

const initCounterpartyMedium = (value) => {
  // if (!state.readOnly) insThis.voinfo.setItemDict('counterpartyMedium', insThis.counterpartyMajorDictItems.filter(item => item.code.length === 3 && item.code.indexOf(value) !== -1))
  if (value !== 'B') {
    // insThis.voinfo.setItemRequired('economicTypeSupervision', true)
  } else {
    insThis.voinfo.setItemRequired('economicTypeSupervision', false)
  }

}
const initCounterpartyMediumOnchange = (value) => {
  // if (!state.readOnly) insThis.voinfo.setItemDict('counterpartyMedium', insThis.counterpartyMajorDictItems.filter(item => item.code.length === 3 && item.code.indexOf(value) !== -1))
  if (value !== 'B') {
    // insThis.voinfo.setItemRequired('economicTypeSupervision', true)
  } else {
    insThis.voinfo.setItemRequired('economicTypeSupervision', false)
  }
  insThis.voinfo.setValue('counterpartyMedium', undefined)
  insThis.voinfo.setValue('counterpartyMinor', undefined)
  if (value === 'A') {
    insThis.voinfo.setValue('counterpartyMedium', 'A01')
  }
  if (value === 'C') {
    insThis.voinfo.setValue('counterpartyMedium', 'C01')
  }
  if (value === 'B') {
    insThis.voinfo.setValue('counterpartyMedium', 'B01')
  }
}

const initCounterpartyMinor = (value) => {
  if (!state.readOnly) insThis.voinfo.setItemDict('counterpartyMinor', insThis.counterpartyMajorDictItems.filter(item => item.code.length === 5 && item.code.indexOf(value) !== -1))
}
const initCounterpartyMinorOnChange = (value) => {
  if (!state.readOnly) {
    insThis.voinfo.setItemDict('counterpartyMinor', insThis.counterpartyMajorDictItems.filter(item => item.code.length === 5 && item.code.indexOf(value) !== -1))
    insThis.voinfo.setValue('counterpartyMinor', undefined)
  }
  if ('A01' === value) {
    insThis.voinfo.setValue('counterpartyMinor', 'A0101')
  }
  if ('C01' === value) {
    insThis.voinfo.setValue('counterpartyMinor', 'C0101')
  }
  if ('B01' === value) {
    insThis.voinfo.setValue('counterpartyMinor', 'B0101')
  }

}

const initIndCategoryMedium = (value) => {
  if (!state.readOnly && value) {
    insThis.voinfo.setItemDict('indCategoryMedium', insThis.indCategoryMajorDictItems.filter(item => item.code.length === 4 && item.code.indexOf(value) !== -1))
    insThis.voinfo.setValue('indCategoryMedium', undefined)
    insThis.voinfo.setValue('indCategoryMinor', undefined)
  }
}

const initIndCategoryMinor = (value) => {
  if (!state.readOnly && value) {
    insThis.voinfo.setItemDict('indCategoryMinor', insThis.indCategoryMajorDictItems.filter(item => item.code.length === 5 && item.code.indexOf(value) !== -1))
    insThis.voinfo.setValue('indCategoryMinor', undefined)
  }
}

const initIsClique = (value) => {
  if (value === 'Y') {
    insThis.voinfo.setItemVisible("cliqueCustName", true);
    insThis.voinfo.setItemRequired("cliqueCustName", true);

  } else {
    insThis.voinfo.setItemVisible("cliqueCustName", false);
  }
}

const initOrgType = (value) => {
  if (!state.readOnly && !insThis.voinfo.getValue('orgType')) {
    if (insThis.voinfo.getValue('custCertificateType') === 'document_type16' && value && value.length >= 2) {
      const flag = value.substr(0, 2);
      // 企业	93、91
      // 事业单位	12
      // 机关	11、19
      // 社会团体	13、51
      // 个体工商户	92
      // 其他	52、59、53、Y1、34
      // Enterprise	企业
      // PubInstitutions	事业单位
      // Prgan	机关
      // SocialOrgan	社会团体
      // Individual	个体工商户
      // Other	其他
      if ('93、91'.indexOf(flag) !== -1) {
        insThis.voinfo.setValue('orgType', 'Enterprise');
      } else if ('12'.indexOf(flag) !== -1) {
        insThis.voinfo.setValue('orgType', 'PubInstitutions');
      } else if ('11、19'.indexOf(flag) !== -1) {
        insThis.voinfo.setValue('orgType', 'Prgan');
      } else if ('13、51'.indexOf(flag) !== -1) {
        insThis.voinfo.setValue('orgType', 'SocialOrgan');
      } else if ('92'.indexOf(flag) !== -1) {
        insThis.voinfo.setValue('orgType', 'Individual');
      } else {
        insThis.voinfo.setValue('orgType', 'Other');
      }
    }
    if (insThis.voinfo.getValue('custCertificateType') === 'document_type16') {
      insThis.voinfo.setValue('taxNo', insThis.voinfo.getValue('custCertificateNo'))
    }
  }
}

const initDictByInnerIndustry = (value) => {
  if (!state.readOnly && value) {
    const flag1 = insThis.innerSubIndustryDictItems.filter(item => value === item.code)[0].sortCode;
    insThis.voinfo.setValue('innerSubIndustry', undefined)
    const flag = insThis.innerSubIndustryDictItems.filter(item => item.sortCode.length == 4 && item.sortCode.substr(0, 2) == flag1)
    insThis.voinfo.setItemDict('innerSubIndustry', flag)
  }

  if ('Education' == value && insThis.voinfo.getValue('innerSubIndustry') === '1302') {//法人客户的“内部行业（客户）”为“教育”，且“内部子行业（客户）”为：“公办高校”。
    insThis.voinfo.setValue('counterpartyMajor', 'C')
  } else if ('FinancialInstitutions' === value) {
    if (insThis.voinfo.getValue('innerSubIndustry') === '1804'
      || insThis.voinfo.getValue('innerSubIndustry') === '1805'
      || insThis.voinfo.getValue('innerSubIndustry') === '1806'
      || insThis.voinfo.getValue('innerSubIndustry') === '1807'
      || insThis.voinfo.getValue('innerSubIndustry') === '1801'
      || insThis.voinfo.getValue('innerSubIndustry') === '1808') {
      insThis.voinfo.setValue('counterpartyMedium', 'D01')
      if (insThis.voinfo.getValue('innerSubIndustry') === '1804') {
        insThis.voinfo.setValue('counterpartyMinor', 'D0101')
      } else if (insThis.voinfo.getValue('innerSubIndustry') === '1805') {
        insThis.voinfo.setValue('counterpartyMinor', 'D0102')
      } else if (insThis.voinfo.getValue('innerSubIndustry') === '1806') {
        insThis.voinfo.setValue('counterpartyMinor', 'D0103')
      } else if (insThis.voinfo.getValue('innerSubIndustry') === '1807') {
        insThis.voinfo.setValue('counterpartyMinor', 'D0104')
      } else if (insThis.voinfo.getValue('innerSubIndustry') === '1801') {
        insThis.voinfo.setValue('counterpartyMinor', 'D0105')
      } else if (insThis.voinfo.getValue('innerSubIndustry') === '1808') {
        insThis.voinfo.setValue('counterpartyMinor', 'D0106')
      }
      insThis.voinfo.setValue('counterpartyMajor', 'D')
    } else if (insThis.voinfo.getValue('innerSubIndustry') === '1809' || insThis.voinfo.getValue('innerSubIndustry') === '1802' || insThis.voinfo.getValue('innerSubIndustry') === '1803') {
      if (insThis.voinfo.getValue('innerSubIndustry') === '1809') {
        insThis.voinfo.setValue('counterpartyMajor', 'D02')
        insThis.voinfo.setValue('counterpartyMinor', 'D0201')
      } else if (insThis.voinfo.getValue('innerSubIndustry') === '1802') {
        insThis.voinfo.setValue('counterpartyMinor', 'D0301')
        insThis.voinfo.setValue('counterpartyMajor', 'D03')
      } else if (insThis.voinfo.getValue('innerSubIndustry') === '1803') {
        insThis.voinfo.setValue('counterpartyMajor', 'D04')
        insThis.voinfo.setValue('counterpartyMinor', 'D0401')
      }
    }
  } else if ('RegionalFinanOrganizations' === value) {//地方金融组织

  } else if ('RegionalFinanOrganizations' === value) {
    insThis.voinfo.setValue('counterpartyMajor', 'E')
  } else (
    insThis.voinfo.setValue('counterpartyMajor', 'B')
  )
}

//调用企查查获取886-735客户信息
const getCustInfoFromQCC = async (value) => {
  if (!state.readOnly) {
    await _this.$rest.post('/qcc/getQccInfoByApiCode735', {
      custName: state.custName,
      dictCode: '050501'
    }, undefined, 'cust').then(res => {
      if (res.code === '00000000') {
        var obj = JSON.parse(res.data);
        insThis.voinfo.setValue('legalName', obj.OperName)
        //成立日期
        insThis.voinfo.setValue('establishDate', dayjs(obj.StartDate).format("YYYY-MM-DD"))
        //营业许可证到期日
        insThis.voinfo.setValue('bizLicenseExpireDate', obj.TermEnd === '无固定期限' ? '2099-12-31' : obj.TermEnd)
        //客户所属行业门类
        insThis.voinfo.setValue('custIndCategory', obj.Industry.IndustryCode)
        //行业门类大类
        if (obj.Industry.SubIndustryCode)
          insThis.voinfo.setValue('indCategoryMajor', obj.Industry.IndustryCode + obj.Industry.SubIndustryCode)
        //行业门类中类
        if (obj.Industry.MiddleCategoryCode)
          insThis.voinfo.setValue('indCategoryMedium', obj.Industry.IndustryCode + obj.Industry.MiddleCategoryCode)
        //行业门类小类
        if (obj.Industry.SmallCategoryCode)
          insThis.voinfo.setValue('indCategoryMinor', obj.Industry.IndustryCode + obj.Industry.SmallCategoryCode)
        //联系电话
        insThis.voinfo.setValue('telephoneNo', obj.ContactInfo.PhoneNumber)
        //注册资本（RMB万元）
        insThis.voinfo.setValue('regCapAmt', Number(obj.RegistCapi.split('万元人民币')[0]) * 10000)
        //注册地址
        // insThis.voinfo.setItemBottomTip('regAddressDetail',obj.Address)
        insThis.voinfo.setValue('regAddressDetail', obj.Address)
        //经营范围
        insThis.voinfo.setValue('bizScope', obj.Scope)
        //email
        insThis.voinfo.setValue('email', obj.ContactInfo.Email)

      }
    })
  }
}

const initcustCertificateNovalidate = (value) => {
  console.log(insThis.voinfo.getData())
  if (value === 'document_type16') {
    insThis.voinfo.setItemRequired("custCertificateNo", true);
  } else {
    insThis.voinfo.setItemRequired("custCertificateNo", false);
  }
  if (insThis.voinfo.getValue('custCertificateType') === 'document_type16' && !state.readOnly) {
    insThis.voinfo.setValue('taxNo', insThis.voinfo.getValue('custCertificateNo'))
  }
}

// 当所选归属人为厂商经理时，自动带出渠道经理为所选归属人
const updateInfoDataByOwnId = (value) => {
  if (!state.readOnly) {
    _this.$rest.get(`/custInfo/checkUser/${value}`, undefined, undefined, 'cust').then(res => {
      if (res) {
        insThis.voinfo.setValue('channelManager', value);
      }
    })
  }
}

const updateInfoStyleByCustCategory = (value) => {
  if (value && (value.indexOf('cust_type.vndr') !== -1 || value.indexOf('cust_type.cust') !== -1)) { //  供应商 suppType channelManager
    if (value.indexOf('cust_type.vndr') !== -1) {//供应商
      insThis.voinfo.setItemVisible('suppType', true);
      insThis.voinfo.setItemVisible('channelManager', true);
    } else if (value.indexOf('cust_type.cust') !== -1) {//承租人
      insThis.voinfo.setItemRequired('custCertificateNo', true);
      insThis.voinfo.setItemRequired('actualName', true);
      insThis.voinfo.setItemRequired('actualIdType', true);
      insThis.voinfo.setItemRequired('actualIdNo', true);
      insThis.voinfo.setItemVisible('suppType', false);
      insThis.voinfo.setItemVisible('channelManager', false);
    }

    if (value.indexOf('cust_type.cust') !== -1) {
      let taxQualification = insThis.voinfo.getValue('taxQualification');
      //客户类型勾选承租人，开票信息中纳税人类别为一般纳税人时，【开票地址、开票电话、开户账号】必填，开户行非必填，均不校验输入格式；
      // 若为非一般纳税人时，【开票地址、开票电话、开户行、开户账号】非必填，均不校验输入格式；
      if (taxQualification !== null && taxQualification !== undefined && taxQualification === 'GeneralTaxpayer') {
        insThis.voinfo.setItemRequired('invoiceAddress', true);
        insThis.voinfo.setItemRequired('invoiceTelephone', true);
        insThis.voinfo.setItemRequired('bankAccountNo', true);
      } else {
        insThis.voinfo.setItemRequired('openingBank', false);
        insThis.voinfo.setItemRequired('bankAccountNo', false);
        insThis.voinfo.setItemRequired('invoiceAddress', false);
        insThis.voinfo.setItemRequired('invoiceTelephone', false);
      }
    } else {
      insThis.voinfo.setItemRequired('openingBank', false);
      insThis.voinfo.setItemRequired('bankAccountNo', false);
      insThis.voinfo.setItemRequired('invoiceAddress', false);
      insThis.voinfo.setItemRequired('invoiceTelephone', false);
    }
    insThis.voinfo.setItemRequired('invoiceCustName', true);
    insThis.voinfo.setItemRequired('taxNo', true);
    insThis.voinfo.setItemRequired('taxQualification', true);
  } else {
    insThis.voinfo.setItemRequired('custCertificateNo', false);
    insThis.voinfo.setItemRequired('actualName', false);
    insThis.voinfo.setItemRequired('actualIdType', false);
    insThis.voinfo.setItemRequired('actualIdNo', false);
    insThis.voinfo.setItemVisible('suppType', false);
    insThis.voinfo.setItemVisible('channelManager', false)
    insThis.voinfo.setItemVisible('suppType', false);
    insThis.voinfo.setItemVisible('channelManager', false);
    insThis.voinfo.setItemRequired('invoiceCustName', false);
    insThis.voinfo.setItemRequired('taxNo', false);
    insThis.voinfo.setItemRequired('taxQualification', false);
    insThis.voinfo.setItemRequired('openingBank', false);
    insThis.voinfo.setItemRequired('bankAccountNo', false);
    insThis.voinfo.setItemRequired('invoiceAddress', false);
    insThis.voinfo.setItemRequired('invoiceTelephone', false);
  }
  // if (value && value.indexOf('cust_type.cust') !== -1){  //  承租人 custCertificateNo actualName actualIdType actualIdNo
  //   // _this.voinfo.setItemRequired('custCertificateType', true);
  //   _this.voinfo.setItemRequired('custCertificateNo', true);
  //   _this.voinfo.setItemRequired('invoiceCustName', true);
  //   _this.voinfo.setItemRequired('taxNo', true);
  //   _this.voinfo.setItemRequired('taxQualification', true);
  //   _this.voinfo.setItemRequired('openingBank', true);
  //   _this.voinfo.setItemRequired('bankAccountNo', true);
  //   _this.voinfo.setItemRequired('invoiceAddress', true);
  //   _this.voinfo.setItemRequired('invoiceTelephone', true);
  //   _this.voinfo.setItemRequired('actualName', true);
  //   _this.voinfo.setItemRequired('actualIdType', true);
  //   _this.voinfo.setItemRequired('actualIdNo', true);
  // } else {
  //   // _this.voinfo.setItemRequired('custCertificateType', false);
  //   _this.voinfo.setItemRequired('custCertificateNo', false);
  //   _this.voinfo.setItemRequired('invoiceCustName', false);
  //   _this.voinfo.setItemRequired('taxNo', false);
  //   _this.voinfo.setItemRequired('taxQualification', false);
  //   _this.voinfo.setItemRequired('openingBank', false);
  //   _this.voinfo.setItemRequired('bankAccountNo', false);
  //   _this.voinfo.setItemRequired('invoiceAddress', false);
  //   _this.voinfo.setItemRequired('invoiceTelephone', false);
  //   _this.voinfo.setItemRequired('actualName', false);
  //   _this.voinfo.setItemRequired('actualIdType', false);
  //   _this.voinfo.setItemRequired('actualIdNo', false);
  // }

  if (value && (value.indexOf('cust_type.cust') !== -1 || value.indexOf('cust_type.assuror') !== -1 || value.indexOf('cust_type.guarantor') !== -1)) {  //  承租人、保证人、抵押人
    insThis.voinfo.setItemRequired('orgType', true);
    insThis.voinfo.setItemRequired('custScale', true);
    insThis.voinfo.setItemRequired('establishDate', true);
    insThis.voinfo.setItemRequired('bizLicenseExpireDate', true);
    // insThis.voinfo.setItemRequired('economicType', true);
    insThis.voinfo.setItemRequired('custIndCategory', true);
    insThis.voinfo.setItemRequired('indCategoryMajor', true);
    insThis.voinfo.setItemRequired('indCategoryMedium', true);
    insThis.voinfo.setItemRequired('indCategoryMinor', true);
    insThis.voinfo.setItemRequired('country', true);
    insThis.voinfo.setItemRequired('regCapCurrency', true);
    insThis.voinfo.setItemRequired('regCapAmt', true);
    insThis.voinfo.setItemRequired('regAddressDetail', true);
    insThis.voinfo.setItemRequired('bizAddressDetail', true);
    insThis.voinfo.setItemRequired('bizScope', true);
  } else {
    insThis.voinfo.setItemRequired('orgType', false);
    insThis.voinfo.setItemRequired('custScale', false);
    insThis.voinfo.setItemRequired('establishDate', false);
    insThis.voinfo.setItemRequired('bizLicenseExpireDate', false);
    insThis.voinfo.setItemRequired('economicType', false);
    insThis.voinfo.setItemRequired('custIndCategory', false);
    insThis.voinfo.setItemRequired('indCategoryMajor', false);
    insThis.voinfo.setItemRequired('indCategoryMedium', false);
    insThis.voinfo.setItemRequired('indCategoryMinor', false);
    insThis.voinfo.setItemRequired('country', false);
    insThis.voinfo.setItemRequired('regCapCurrency', false);
    insThis.voinfo.setItemRequired('regCapAmt', false);
    insThis.voinfo.setItemRequired('regAddressDetail', false);
    insThis.voinfo.setItemRequired('bizAddressDetail', false);
    insThis.voinfo.setItemRequired('bizScope', false);
  }

  if (value && value.indexOf('cust_type.other') !== -1) {  //  其他
    insThis.voinfo.setItemVisible('custTypeRemarks', true);
    insThis.voinfo.setItemRequired('custTypeRemarks', true);
    if (value === 'cust_type.other') { // 仅包含其他
      insThis.voinfo.setItemRequired('legalName', false);
      insThis.voinfo.setItemRequired('legalIdType', false);
      insThis.voinfo.setItemRequired('legalIdNo', false);
    } else {
      insThis.voinfo.setItemRequired('legalName', true);
      insThis.voinfo.setItemRequired('legalIdType', true);
      insThis.voinfo.setItemRequired('legalIdNo', true);
    }
  } else {
    insThis.voinfo.setItemVisible('custTypeRemarks', false);
    insThis.voinfo.setItemRequired('custTypeRemarks', false);
    insThis.voinfo.setItemRequired('legalName', true);
    insThis.voinfo.setItemRequired('legalIdType', true);
    insThis.voinfo.setItemRequired('legalIdNo', true);
  }

  if (value && (value.indexOf('cust_type.cust') !== -1)) {//  承租人、保证人、抵押人
    insThis.voinfo.setItemRequired('legalName', true);
    insThis.voinfo.setItemRequired('legalIdType', true);
    insThis.voinfo.setItemRequired('legalIdNo', true);
    insThis.voinfo.setItemRequired('actualName', true);
    insThis.voinfo.setItemRequired('actualIdType', true);
    insThis.voinfo.setItemRequired('actualIdNo', true);
  } else {
    insThis.voinfo.setItemRequired('legalName', false);
    insThis.voinfo.setItemRequired('legalIdType', false);
    insThis.voinfo.setItemRequired('legalIdNo', false);
    insThis.voinfo.setItemRequired('actualName', false);
    insThis.voinfo.setItemRequired('actualIdType', false);
    insThis.voinfo.setItemRequired('actualIdNo', false);
  }
}

const tempSave = () => {
  _this.$openLoading();
  insThis.voinfo.setValue('dataStatus', 'INACTIVE')
  if (state.legalNameForSelect && state.legalNameForSelect !== insThis.voinfo.getValue('legalName')) {
    insThis.voinfo.setValue('legalId', '')
  }
  nextTick(() => {
    insThis.voinfo.saveWithoutValidate((err, values) => {
      if (err) {
        _this.$Message.error(langData.base.appframe.system.saveFailed)
      }
      props.param.QCCFlag = false
      props.refreshTable && props.refreshTable()
      _this.$closeLoading();
    })
  })

}

const save = () => {
  const regAddressDetail = insThis.voinfo.getValue('regAddressDetail');
  let regAddressDetailRequired = insThis.voinfo.getElements().find(i => i.code === 'regAddressDetail').elementUIHint.required;
  _this.$openLoading()
  insThis.voinfo.validate(error => {
    if (!error) {
      if (regAddressDetailRequired) {
        if (!regAddressDetail || (JSON.parse(regAddressDetail).code?.length < 2 && '710000' !== JSON.parse(regAddressDetail).code?.[0]
            && '810000' !== JSON.parse(regAddressDetail).code?.[0] && '820000' !== JSON.parse(regAddressDetail).code?.[0])) {
          insThis.voinfo.setItemBottomTip('regAddressDetail', "请完善注册地址的省市区信息")
          _this.$Message.warn('请完善注册地址的省市区信息')
          _this.$closeLoading()
          return
        }

      }
      if (insThis.voinfo.getValue('legalIdType') !== 'document_type1') {
        checkOnly()
      } else {
        //二三要素校验
        if (state.legalName !== insThis.voinfo.getValue('legalName') || state.legalIdNo !== insThis.voinfo.getValue('legalIdNo') || state.legalCellphoneNo !== insThis.voinfo.getValue('legalCellphoneNo')) {
          if (!insThis.voinfo.getValue('legalIdNo') && insThis.voinfo.getValue('legalName') && insThis.voinfo.getValue('legalCellphoneNo')
            && (state.legalName !== insThis.voinfo.getValue('legalName') || state.legalCellphoneNo !== insThis.voinfo.getValue('legalCellphoneNo'))
          ) {
            //二要素
            _this.$rest.post(`/alibaba/checkTwoElementsVerification`,
              {
                name: insThis.voinfo.getValue('legalName'),
                inputNumber: insThis.voinfo.getValue('legalCellphoneNo'),
                dictCode: '050513'
              }, undefined, 'cust')
              .then(res => {
                _this.$closeLoading()
                if (res && res.code === '00000000') {
                  if (res.data && JSON.parse(res.data).isConsistent === '1') {
                    insThis.voinfo.setValue('TwoElementCheckResult', 'Ckecked')
                    checkOnly()
                  } else {
                    _this.$Modal.confirm({
                      title: '确认',
                      content: '该客户姓名及手机号二要素验证不通过，是否继续保存？',
                      onOk: () => {
                        insThis.voinfo.setValue('TwoElementCheckResult', 'NoCkeck')
                        checkOnly()
                      },
                      onCancel: () => {
                      },
                    })
                  }
                } else {
                  _this.$Message.error('二要素接口：' + res.msg) // 请求失败提示
                }
              }).catch(e => {
              _this.$closeLoading()
            })
          } else if (insThis.voinfo.getValue('legalIdNo') && insThis.voinfo.getValue('legalName') && insThis.voinfo.getValue('legalCellphoneNo')
            && (state.legalName !== insThis.voinfo.getValue('legalName') || state.legalIdNo !== insThis.voinfo.getValue('legalIdNo') || state.legalCellphoneNo !== insThis.voinfo.getValue('legalCellphoneNo'))
          ) {
            let twoCheckFlag = false;
            let threeCheckFlag = false;
            let msg = '';
            //三要素
            _this.$rest.post(`/alibaba/checkThreeElementsVerification`,
              {
                name: insThis.voinfo.getValue('legalName'),
                inputNumber: insThis.voinfo.getValue('legalCellphoneNo'),
                certCode: insThis.voinfo.getValue('legalIdNo'),
                dictCode: '050513'
              }, undefined, 'cust').then(res => {
              _this.$closeLoading()
              if (res && res.code === '00000000') {
                if (res.data && JSON.parse(res.data).isConsistent === '1') {
                  threeCheckFlag = true
                  insThis.voinfo.setValue('ThreeElementCheckResult', 'Ckecked')
                  insThis.voinfo.setValue('TwoElementCheckResult', 'Ckecked')
                  checkOnly()

                } else {
                  // _this.$Modal.confirm({
                  //  title: '确认',
                  //   content: '该客户姓名/身份证/手机号验证不通过，是否继续保存？',
                  // onOk: () => {
                  //更新二，三要素结果为未验证
                  insThis.voinfo.setValue('ThreeElementCheckResult', 'NoCkeck')
                  //若本次修改字段含“姓名/手机号”字段，则调用二要素验证接口
                  if (insThis.voinfo.getValue('legalName') != state.legalName || insThis.voinfo.getValue('legalCellphoneNo') != state.legalCellphoneNo) {
                    //二要素
                    _this.$rest.post(`/alibaba/checkTwoElementsVerification`,
                      {
                        name: insThis.voinfo.getValue('legalName'),
                        inputNumber: insThis.voinfo.getValue('legalCellphoneNo'),
                        dictCode: '050513'
                      }, undefined, 'cust')
                      .then(res => {
                        if (res && res.data) {
                          if (res.data.isConsistent === '1') {
                            twoCheckFlag = true
                            insThis.voinfo.setValue('TwoElementCheckResult', 'Ckecked')
                            checkOnly()

                          } else {
                            if (!threeCheckFlag && !twoCheckFlag) {
                              msg = '二要素、三要素均'
                            } else if (!threeCheckFlag && twoCheckFlag) {
                              msg = '三要素'
                            } else if (!twoCheckFlag && threeCheckFlag) {
                              msg = '二要素'
                            }
                            _this.$Modal.confirm({
                              title: '确认',
                              content: '该客户姓名/身份证/手机号' + msg + '验证不通过，是否继续保存？',
                              onOk: () => {
                                checkOnly()
                              },
                              onCancel: () => {
                              },
                            })
                          }
                        } else {
                          _this.$Message.error('二要素接口：' + res.msg) // 请求失败提示
                        }
                      })
                  } else {
                    checkOnly()
                  }
                  // }
                  // })
                }
              } else {
                _this.$Message.error('三要素接口：' + res.msg) // 请求失败提示
              }
            }).catch(e => {
              _this.$closeLoading()
            })
          } else {
            checkOnly()
          }
        } else {
          checkOnly()
          _this.$closeLoading()
        }
      }
    } else {
      _this.$closeLoading()

      _this.$Message.error("信息录入不完整或录入错误，请确认。");
    }
  })

}
const checkOnly = () => {
  if ('ACTIVE' === state.datdaStatus1) {
    if (state.custName !== insThis.voinfo.getValue('custName')
      || state.invoiceCustName !== insThis.voinfo.getValue('invoiceCustName')
      || state.taxNo !== insThis.voinfo.getValue('taxNo')
      || state.taxQualification !== insThis.voinfo.getValue('taxQualification')
      || state.openingBank !== insThis.voinfo.getValue('openingBank')
      || state.bankAccountNo !== insThis.voinfo.getValue('bankAccountNo')
      || state.invoiceAddress !== insThis.voinfo.getValue('invoiceAddress')
      || state.invoiceTelephone !== insThis.voinfo.getValue('invoiceTelephone')
    ) {
      insThis.voinfo.setValue('noticeFlag', 'Y')
    }
  }
  if (state.custName != insThis.voinfo.getValue('custName')) {

    _this.$rest.post('/qcc/getQccInfoByApiCode735', {
      custName: state.custName,
      dictCode: '050501'
    }, undefined, 'cust').then(res => {
      _this.$closeLoading()
      if (res.code === '00000000' && res.data) {
        var obj = JSON.parse(res.data);

        const qccCustName = obj.Name
        const qccCertNo = obj.CreditCode
        if (qccCustName !== insThis.voinfo.getValue('custName') || qccCertNo != insThis.voinfo.getValue('custCertificateNo')) {
          _this.$Modal.confirm({
            title: '确认',
            content: '该客户客户名称及证件号码与企查查查询信息不一致，请确认是否继续保存？',
            onOk: () => {
              _this.$rest.get(`/custInfo/checkOnly/${insThis.voinfo.getValue('custName')}/${insThis.voinfo.getValue('custCertificateNo')}/${insThis.voinfo.getValue('id')}`, undefined, undefined, 'cust').then(res => {
                if (res && res.code == '00009999') {
                  let content = res.msg;
                  if (content.indexOf('进行相关权限申请') > 0) {
                    _this.$Modal.confirm({
                      title: '确认',
                      content: content,
                      onOk: () => {
                        // props.param.closeModel();
                        turnOverAllowHold()
                      }
                    })
                  } else {
                    _this.$Message.error(res.msg)
                    return;
                  }
                } else {
                  //保存
                  insThis.voinfo.invoke('checkMaterials', insThis.voinfo.getData()).then((res) => {
                    if (res) {
                      _this.$Message.error("请上传资质文件:" + res)
                    } else {
                      insThis.voinfo.setValue('dataStatus', 'ACTIVE');
                      if (state.legalNameForSelect && state.legalNameForSelect !== insThis.voinfo.getValue('legalName')) {
                        insThis.voinfo.setValue('legalId', '')
                      }
                      nextTick(() => {
                        insThis.voinfo.saveData().then(res => {
                          checkBlackOrGrey()
                          _this.$closeLoading();
                          state.dataStatus = res.dataStatus
                          props.param.QCCFlag = false
                          props.refreshTable && props.refreshTable()
                          _this.$refresh()
                        }).catch(e => {
                          _this.$Message.error(langData.base.appframe.system.saveFailed)
                          _this.$closeLoading();
                          insThis.voinfo.setValue('dataStatus', 'INACTIVE');
                        })
                      });
                    }

                  })

                }
              }).catch(error => {
                _this.$Message.error(error)
                console.log(error)
                return;
              })
            },

          })
        } else {
          //保存
          insThis.voinfo.invoke('checkMaterials', insThis.voinfo.getData()).then((res) => {
            if (res) {
              _this.$Message.error("请上传资质文件:" + res)
            } else {
              insThis.voinfo.setValue('dataStatus', 'ACTIVE');
              if (state.legalNameForSelect && state.legalNameForSelect !== insThis.voinfo.getValue('legalName')) {
                insThis.voinfo.setValue('legalId', '')
              }
              nextTick(() => {
                insThis.voinfo.saveData().then(res => {
                  checkBlackOrGrey()
                  _this.$closeLoading();
                  state.dataStatus = res.dataStatus
                  props.param.QCCFlag = false
                  props.refreshTable && props.refreshTable()
                  _this.$refresh()
                }).catch(e => {
                  _this.$Message.error(langData.base.appframe.system.saveFailed)
                  _this.$closeLoading();
                  insThis.voinfo.setValue('dataStatus', 'INACTIVE');
                })
              });
            }

          })

        }
      }
    }).catch(res => {
      _this.$closeLoading()
    })

    //  _this.$rest.get(`/custInfo/checkOnly/${insThis.voinfo.getValue('custName')}/${insThis.voinfo.getValue('custCertificateNo')}`).then(res => {
    //   if (res && res.code == '00009999') {
    //     let content = res.msg;
    //     if (content.indexOf('进行相关权限申请') > 0) {
    //       _this.$Modal.confirm({
    //         title: '确认',
    //         content: content,
    //         onOk: () => {
    //           // props.param.closeModel();
    //           turnOverAllowHold()
    //         }
    //       })
    //     } else {
    //       _this.$Message.error(res.msg)
    //       return;
    //     }
    //   } else{
    //     //保存
    //     insThis.voinfo.setValue('dataStatus','ACTIVE');
    //         nextTick(()=>{
    //               insThis.voinfo.saveData().then(res=>{
    //                 checkBlackOrGrey()
    //                 _this.$closeLoading();
    //                 state.dataStatus = res.dataStatus
    //                 props.param.QCCFlag = false
    //                 _this.$refresh()
    //               }).catch(e=>{
    //                 _this.$Message.error(langData.base.appframe.system.saveFailed)
    //                 _this.$closeLoading();
    //                 insThis.voinfo.setValue('dataStatus','INACTIVE');
    //               })
    //             });
    //   }
    // }).catch(error => {
    //   _this.$Message.error('客户唯一性校验出错')
    //   console.log(error)
    //   return;
    // })
  } else {
    //保存
    insThis.voinfo.invoke('checkMaterials', insThis.voinfo.getData()).then((res) => {
      _this.$closeLoading()
      if (res) {
        _this.$Message.error("请上传资质文件:" + res)
      } else {
        insThis.voinfo.setValue('dataStatus', 'ACTIVE');
        if (state.legalNameForSelect && state.legalNameForSelect !== insThis.voinfo.getValue('legalName')) {
          insThis.voinfo.setValue('legalId', '')
        }
        nextTick(() => {
          insThis.voinfo.saveData().then(res => {
            checkBlackOrGrey()
            _this.$closeLoading();
            state.dataStatus = res.dataStatus
            props.param.QCCFlag = false
            props.refreshTable && props.refreshTable()
            _this.$refresh()
          }).catch(e => {
            _this.$Message.error(langData.base.appframe.system.saveFailed)
            _this.$closeLoading();
            insThis.voinfo.setValue('dataStatus', 'INACTIVE');
          })
        });
      }
    }).catch((e) => {
      _this.$closeLoading()
    })

  }

}

const checkBlackOrGrey = () => {
  _this.$rest.get(`/custInfo/checkBlackGrey/${insThis.voinfo.getValue('custName')}/${insThis.voinfo.getValue('custCertificateNo')}`, undefined, undefined, 'cust').then(res => {
    if (res.data) {
      const type = res.data;
      let msg = '';
      if (type.includes('BlackList') && type.includes('GreyList')) {
        msg = '该客户属于公司【黑名单】+【灰名单】，如需对该客户进行业务操作，可在黑名单管理、灰名单管理中申请移出。'
      } else if (type.includes('BlackList')) {
        msg = '该客户属于公司【黑名单】，如需对该客户进行业务操作，可在黑名单管理中申请移出。'
      } else if (type.includes('GreyList')) {
        msg = '该客户属于公司【灰名单】，如需对该客户进行业务操作，可在灰名单管理中申请移出。'
      }
      _this.$Message.error(msg)
    }
  })
}
const turnOverAllowHold = () => {
  _this.$rest.get(`/cust/permission/startEntPermissionApply`, undefined, undefined, 'cust').then((res) => {
    _this.$flexTabs.open('权限申请', 'Cust/CustomerMana/Permission/CustPermissionApply', {
      record: res.record,
      custType: 'company',
      custName: insThis.voinfo.getValue('custName'),
      custCertificateType: insThis.voinfo.getValue('custCertificateType'),
      custCertificateNo: insThis.voinfo.getValue('custCertificateNo')
    })
  }).catch(e => {
    _this.$Message.error(e.message || '发起失败');
  })
}

const cancel = () => {
  _this.$flexTabs.close(props.param.__id)
}

const getCustCategory = () => {
  return insThis.voinfo.getValue('custCategory');
}

const getCustData = () => {
  _this.$rest.get(`/cust/getCustData/${props.param.id}/ent`, undefined, undefined, 'cust').then((res) => {
    if (res.custName) {
      state.custName = res.custName
      state.custId = res.custCode
      state.relationId = res.enterpriseId
      state.hasInit = true
      state.dataStatus = res.dataStatus
    } else {
      state.hasInit = false;
      _this.$Modal.warning({
        title: "无客户查看权限!"
      })
    }
  })
}

//页面挂载前，初始化数据源
onBeforeMount(() => {
  getCustData();
})

const _renderEnterpriseInfo = () => {
  let showCredit = false;
  try {
    showCredit = _this.$cache.getUser().roles.find(i => i.code === 'R1401')
  } catch (e) {

  }
  return (
    <TopFixed
      title={state.custName}
      button={!state.readOnly && <>
        {state.dataStatus && state.dataStatus != 'ACTIVE' ?
          <Button onClick={tempSave} type='success' title='暂存的客户无法发起项目，保存后才可使用'
                  size="default">暂存</Button> : null}
        <Button onClick={save} type='success' size="default" style={{ marginLeft: '10px' }}>保存</Button>
        <Button size="default" onClick={cancel} style={{ marginLeft: '10px' }}>取消</Button></>}>
      {state.hasInit ? (
        <div>
          <DetailInfo
            dataFormId="cust-cust_enterprise_info"
            dataReady={dataReady}
            formReady={formReady}
            labelWidth={'180px'}
            contextPath={'cust'}
            reading={state.readOnly}
            params={{ custId: state.custId, id: props.param.id }} />

          {showCredit && <DetailInfo
            dataFormId="cust-cust_supply_credit_amt"
            dataReady={dataReady}
            formReady={formReady}
            labelWidth={'180px'}
            contextPath={'cust'}
            params={{ custId: state.custId, id: props.param.id }} />
          }
        </div>) : null}
    </TopFixed>
  )
}


defineExpose({})
</script>
<style lang='less'>
</style>
