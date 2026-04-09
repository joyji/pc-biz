<template>
<div class="page-container">
    <span class="pnlToggle" @click="toggleSideBar" :style="{left:state.showSideBar?'400px':'0px'}">{{ state.showSideBar?'收起':'展开' }}</span>
    <div class="sidebar" v-show="state.showSideBar"> 
      <a-menu
          mode="inline"
          class="navigation-menu"
          v-model:openKeys="openKeys"
          v-if="state.hasInitMenu"
          :selectable="false"
      >
        <template v-for="(parent,index) in leftIndexs" :key="`parent-${index}`">
            <a-sub-menu :id="parent.key" >
              <template #title> <Tooltip :title="parent.msg" >{{ parent.label }}</Tooltip> </template>
              <a-menu-item 
                v-for="subMenu in parent.children" 
                :key="subMenu.modelDataFormId"
                :icon="getMenuStatusIco(subMenu.indexValue)"
              >
                <div class="flex">
                  <Tooltip :title="subMenu.modelMassage" :overlayStyle="{whiteSpace:'pre-wrap'}">
                    <span class="title" :title="tool.fmtIndexName(subMenu.dataDescribe)">
                      <span v-if="subMenu.must=='Y'" class="flag">*</span>
                      <span>{{ tool.fmtIndexName(subMenu.dataDescribe) }}</span>
                    </span>
                  </Tooltip> 
                  <div class="handle">
                    <template v-if="subMenu.dataFormat=='Radio'">
                        <RadioBox 
                        :disabled="true"
                          :options="JSON.parse(subMenu.dataValueList)"
                          optionName="itemName"
                          optionField="itemNo"
                          v-model:value="subMenu.indexValue"
                          />                      
                    </template>
                    <!-- 下拉多选 :options="tool.getOptions(subMenu.dataName,subMenu.dataValueList)"-->
                    <template v-else>
                        <a-select 
                          style="width: 150px;"
                          mode="multiple"
                          :options="JSON.parse(subMenu.dataValueList)"
                          :fieldNames="{label:'name',value:'code'}"
                          v-model:value="subMenu.indexValue "
                          :maxTagCount="1"
                          placeholder="请选择"
                          :showArrow="true"
                          :showSearch="false"
                          :listHeight="120"
                          :maxTagTextLength="3"                          
                        />                      
                    </template>
                  </div>
                </div>
              </a-menu-item>
            </a-sub-menu>
        </template>
      </a-menu>
     
    </div>      
  <!-- 主内容区域 -->
  <div class="content-area" ref="contentContainer" v-if="rightIndexs && rightIndexs.length>0">
    <!--右边展示指标详情，id属性用于锚点定位 -->
    <div v-for="(item,idx) in rightIndexs" :key="item.modelDataFormId" :id="item.modelDataFormId"  class="module">
      <Fieldset :legend='tool.fmtIndexName(item.dataDescribe)' v-if="item.modelDataFormId">
        <template v-if="item.modelDataFormId!=houseDataFormId">
          <DetailInfo
                :dataFormId="item.modelDataFormId.split('_')[0]"
                contextPath="pre"
                :params="getParams(item)" 
                :ref="el => refs[item.modelDataFormId] = el"
                :formReady="info=>formReady(info,item)"
                :dataReady="info=>dataReady(info,item)"
                :reading="props.readOnly || tool.isCreditor(props.taskDefKey)"
            />
        </template>
         <template v-else>
         <!-- 房产列表 -->
          <DataTable
                :dataFormId="item.modelDataFormId"
                contextPath="pre"
                :params="{modelInfoId:item.modelInfoId}" 
                :ref="el => refs[item.modelDataFormId] = el"
                :formReady="list=>tableFormReady(list,item)"
                :dataReady="list=>tableDataReady(list,item)"
                :editMode="!props.readOnly && tool.isPromoter(props.taskDefKey)"
                @change="tableOnChange"
            />
         </template>
      </Fieldset>

    </div>
    <div class="pnlBtn" v-if="tool.isPromoter(props.taskDefKey) || tool.isCreditor(props.taskDefKey)">
      <Button :disabled="props.readOnly" @click="goNext" type='primary'>下一步</Button>
      <Button @click="resetResult" type='primary' :disabled="((!state.showReport && !props.showModelResult) || props.readOnly)">一键重置</Button>
    </div> 

    <Fieldset legend='报表结论' v-if="state.showReport || props.showModelResult">
      <DetailInfo
          dataFormId="credit-riskModelItemPetInfo"
          contextPath="pre"
          :params="{modelInfoId:state.resultModelInfoId||props.modelInfoId}"                 
          :reading="true"
          :style="{marginBottom:'20px'}"
      />

      <DataTable
        dataFormId="credit-riskModelItemPetConfig"
        contextPath='pre'
        :formReady="resultFormReady"
        :dataReady="resultDataReady"
        :pageSize="0"
        :params="{modelInfoId:state.resultModelInfoId||props.modelInfoId}" 
        :resizable="false"
        v-if="tool.isCreditOther(props.taskDefKey)"
      />
     </Fieldset>

  </div>
</div>
</template>
  
<script setup lang="jsx">
  import { Tooltip} from 'ant-design-vue';
  import { ref, onMounted, watchEffect, nextTick, reactive, onBeforeMount ,onUnmounted, computed, readonly} from 'vue';
  import {DataTable, DetailInfo,RadioBox,Upload,SelectMulti, AutoTooltip} from '@amix/components' 
  import dayjs from 'dayjs'
  import * as tool from './tool'
  import { eventBus } from '@amix/tools';

  import {validateIDCard} from '@/utils/functions'

  const _this = getCurrentInstance().proxy;
  let insThis = {}; 
  let uploadUrl='/file/opr/uploadFileToOSSWithFileName'; 
 
  const props = defineProps(["procId", "readOnly", "taskDefKey","modelCode","projManageId","modelInfoId","showModelResult","getSubRegionComponent"]);
  
  const houseDataFormId=ref('credit-petproject046RiskModelItemConfig');//房产证
  const doctorDataFormId='credit-petproject051RiskModelItemConfig';//医师证
  const rentHouseDataFormId='credit-petproject029RiskModelItemConfig';//租房合同
  const treatDataFormId='credit-petproject017RiskModelItemConfig';//诊疗许可证
  const businessDataFormId='credit-petproject012RiskModelItemConfig';//工商信息(营业执照)
  const ganrantor3KyesDataFormId='credit-petproject036RiskModelItemConfig';//担保人身份证三要素
  const ganrantorIdentityDataFormId='credit-petproject041RiskModelItemConfig';//担保人身份特征
  const localDataFormId='credit-petproject033RiskModelItemConfig';//现场照片
  const zdDataFormId='credit-petproject091RiskModelItemConfig';
  
  const defaultIcon=<Icon type="Icon-Timeline-Large-Gray1" style={{color:'#DCDCDC',fontSize:'16px'}}/>//默认
  const normalIcon=<Icon type="Icon-Message-Success-2-Medium2" style={{color:'green',fontSize:'16px'}}/>;//正常
  const exceptionIcon=<Icon type="Icon-Message-Warning-2-Medium2" style={{color:'#FF7D00',fontSize:'16px'}}/>;//异常（橙色）
  const unsuiteIcon=<Icon type="gy-unpass" style={{color:'#F53F3F',fontSize:'16px'}}/>//不适合

  const selectedKey = ref(['module1']);//当前选中的菜单项
  const openKeys = ref(['parent-0']);//展开的菜单项（用于一级菜单）
  const contentContainer = ref(null);//内容容器引用
  const isScrolling=ref(false);//用来标记是否是点击事件发起的滚动，用来解决点击事件与滚动监听的事件冲突
  const maxCount=5;//文件最大个数

  const state=reactive({
    showSideBar:true,
    hasInitMenu:false,
    showReport:false,//是否展示报表结论
    fileList1:[],//营业执照
    ganrantorFileList:{},//担保人身份证正面、反面文件
    treatLicenceFileList:[],//诊疗许可证文件
    rentContractFileList:[],//租房合同文件
    localPhotoFileList:[],//现场照片文件
    doctorFileList:[],//医师证文件
    housePhotoFileList:[],//房产证文件
    previewVisible:false,
    previewTitle:'',
    previewImage:'',
    ganrantorList:{},//担保人-支持存放多担保人的身份特征下拉选项的禁用选项
    resultModelInfoId:null,
    changeProjModelInfoId:null,
    isDoctor:false,//是否是医师
  })

  const leftIndexs=ref([]); //左侧菜单内容
  const rightIndexs=ref([]);//右边展示的指标详情
  const refs=ref({});//保存右边所有的子组件的引用，在页面挂载之前进行初始化

  const toggleSideBar = () => {
    state.showSideBar=!state.showSideBar;
  }
  
  //所有指标详情的formReady
  const formReady = (voInfo,item) => {    
    insThis[item.modelDataFormId]=voInfo;

    // 根据模板ID，处理对应的详情信息逻辑
    if(item.modelDataFormId==businessDataFormId){//营业执照（四要素校验）
      licenseFormReady(item);
    }
    else if(item.modelDataFormId==treatDataFormId){//诊疗许可证
      treatLicenceFormReady(item)
    }
    else if(item.modelDataFormId==rentHouseDataFormId){//租房合同
      rentContractFormReady(item)
    }
    else if(item.modelDataFormId.indexOf(ganrantorIdentityDataFormId)>-1){//担保人身份特征
      featureFormReady(item)
    }
    else if(item.modelDataFormId.indexOf(ganrantor3KyesDataFormId)>-1){//担保人身份证（三要素）--身份证
      guarantorFormReady(item)
    }
    else if(item.modelDataFormId==localDataFormId){//现场照片
      localPhotoFromReady(item)
    }
    else if(item.modelDataFormId==doctorDataFormId){//医师证
      doctorLicenceFromReady(item)
    }
    // else if(item.modelDataFormId==zdDataFormId){//中登
    //   zdFormReady(item)
    // }
  }

  const hasReadyTreatForm=ref(false);//许可证是否加载完成
  const hasReadydoctorForm=ref(false);//医师证信息是否加载完成
  const ganrantorsForm=ref([])
  
  //所有指标详情的dataReady(处理文件回写、数据联动)
  const dataReady = (voInfo,item) => {    
    insThis[item.modelDataFormId]=voInfo;
    if(item.modelDataFormId==businessDataFormId){  //营业执照（四要素校验）
      licenseDataReady(item);
    }
    else if(item.modelDataFormId==doctorDataFormId){      //医师证信息     
      let fileJson= insThis[doctorDataFormId]?.getValue("modelFileId");
      let files=getFileListByJson(fileJson); 
      state.doctorFileList=files;
      if(state.isDoctor){
        insThis[item.modelDataFormId]?.setItemRequired("modelFileId",true);
      }
      hasReadydoctorForm.value=true;
    }
    else if(item.modelDataFormId==treatDataFormId){     //诊疗许可证
      //诊疗许可证文件回写
      let files=getFileListByJson(insThis[item.modelDataFormId].getValue('modelFileId'));
      state.treatLicenceFileList=files || [];
      hasReadyTreatForm.value=true;
    }
    else if(item.modelDataFormId.indexOf(ganrantor3KyesDataFormId)>-1){ //担保人身份证（三要素）--身份证
        ganrantorDataReady(item);             
    }
    else if(item.modelDataFormId==rentHouseDataFormId){//租房合同
      let files=getFileListByJson(insThis[item.modelDataFormId].getValue('modelFileId'));
      state.rentContractFileList=files;

      //租房到期日
       let dateStr=tool.getDateStr(insThis[item.modelDataFormId].getValue("petproject028"));
       insThis[item.modelDataFormId].setValue("petproject028",dateStr);
    }
    else if(item.modelDataFormId.indexOf(ganrantorIdentityDataFormId)>-1){//担保人身份特征（担保人可能存在多个）
      featureDataReady(item);    
      nextTick(()=>{
        ganrantorsForm.value.forEach(it=>{
          if(it.dataFormId==item.dataFormId){
            it.hasDataReady=true;
          }
        })
      })
    } 
    else if(item.modelDataFormId==localDataFormId){//现场照片
      let fileList=getFileListByJson(insThis[item.modelDataFormId].getValue('modelFileId'));
      state.localPhotoFileList=fileList;
    }  
    if(ganrantorsForm.value.filter(it=>it.hasDataReady===false).length==0 && hasReadyTreatForm.value && hasReadydoctorForm.value){
      console.log('所有的担保人的身份特征、医疗许可证、医师证信息全部加载完毕');
      setDoctorIsRequired();
    }
  }
  //营业执照（四要素校验）
  const licenseDataReady = (item) => {
    let files=getFileListByJson(insThis[item.modelDataFormId].getValue('modelFileId'));
    state.fileList1=files || [];

    //成立日期
    let dateStr=tool.getDateStr(insThis[item.modelDataFormId].getValue("petproject002"));
    insThis[item.modelDataFormId].setValue("petproject002",dateStr);

    //字段提示语-营业执照名称
    let tips1= insThis[item.modelDataFormId].getValue('modelMassage001');
    if(tips1) insThis[item.modelDataFormId].setItemNotes('petproject001',()=><AutoTooltip title={tips1}>{exceptionIcon}</AutoTooltip>);

    //字段提示语-成立日期
    let tips2= insThis[item.modelDataFormId].getValue('modelMassage002'); 
    if(tips2) insThis[item.modelDataFormId].setItemNotes('petproject002',()=><AutoTooltip title={tips2}>{exceptionIcon}</AutoTooltip>);

    //字段提示语-法代
    let tips3= insThis[item.modelDataFormId].getValue('modelMassage003');
    if(tips3) insThis[item.modelDataFormId].setItemNotes('petproject003',()=><AutoTooltip title={tips3}>{exceptionIcon}</AutoTooltip>);

    //字段提示语-住所地址
    let tips4= insThis[item.modelDataFormId].getValue('modelMassage004');       
     if(tips4) insThis[item.modelDataFormId].setItemNotes('petproject004',()=><AutoTooltip title={tips4}>{exceptionIcon}</AutoTooltip>);
  }
  

  //担保人身份证（三要素)
  const ganrantorDataReady = (item) => {
    let modelDataFormId= item.modelDataFormId;
    let fileJson=insThis[modelDataFormId].getValue('modelFileId');
    let frontFileList=[];
    let backFileList=[];
    if(fileJson){
      try {
        let fileListAll= JSON.parse(fileJson);//保存身份证正、反面照片{front:[{fileId:'',name:''}],back:[{fileId:'',name:''}]}
        frontFileList=fileListAll?.front ||[];
        backFileList=fileListAll?.back ||[];
      } catch (error) {
        console.log(`担保人身份证-文件Json转换失败`)
      }
    } 
    state.ganrantorFileList[modelDataFormId]={};
    state.ganrantorFileList[modelDataFormId].frontFileList=frontFileList || [];
    state.ganrantorFileList[modelDataFormId].backFileList=backFileList || [];

    //有效开始日期
    let startDate=tool.getDateStr(insThis[modelDataFormId].getValue("petproject372"));
    insThis[modelDataFormId].setValue("petproject372",startDate);

    //有效开始日期
    let endDate=tool.getDateStr(insThis[modelDataFormId].getValue("petproject373"));
    insThis[modelDataFormId].setValue("petproject373",endDate);
  }
  /**
   * 1.担保人存在一人为兽医，医师证必传。
   * 2.担保人都不是兽医，且诊疗许可证没有上传，那么医师证必传。诊疗许可证已上传，则医师证非必传。
   * 3.医师证的上传与否，都不反写担保人的身份特征。
   * 4.担保人的身份特征，反写到右侧指标中的身份特征。
   */ 

  //担保人身份特征
  const featureDataReady = (item) => {
      //多担保人时，检查数据回写是否正常
      let fileList=getFileListByJson(insThis[item.modelDataFormId].getValue('modelFileId'));
      state.ganrantorFileList[item.modelDataFormId]={};
      state.ganrantorFileList[item.modelDataFormId].featureList=fileList; 
  
      //petproject040:身份特征
      let identityVals=insThis[item.modelDataFormId].getValue('petproject040');
      let menuInfo=tool.getIndexByKey(leftIndexs,item.modelDataFormId);
      menuInfo.indexValue=identityVals?.split(',')||[]; //联动处理右边菜单,格式处理

      //兽医证上传与否、与【担保人身份特征下拉框-兽医】禁用联动
      state.ganrantorList[item.modelDataFormId]={};
      if(state.ganrantorFileList[item.modelDataFormId].featureList.length>0){
        state.ganrantorList[obj.modelDataFormId].optionDisabled=['01'];
      }    
      let dict=insThis[item.modelDataFormId].getDictItems('petproject040');
      dict=dict.map(it=>{
        return {...it,disabled:true}
      })
      menuInfo.dataValueList=JSON.stringify(dict);   

      insThis[item.modelDataFormId].setItemTemplate('petproject040',()=>{
        return <SelectMulti readOnly={props.readOnly || !tool.isPromoter(props.taskDefKey)} style={{width:'250px'}} optionDisabled={state.ganrantorList[item.modelDataFormId].optionDisabled}
        value={identityVals} onChange={(value)=>{identityChange(value,item.modelDataFormId)}}/>
      })

      //1.担保人存在一人为兽医，医师证必传。
      if(identityVals && identityVals.indexOf('01')>-1){
        state.isDoctor=true;
        insThis[doctorDataFormId]?.setItemRequired("modelFileId",true)
      } 
  }
 
  /**
   * 检查所有的担保人身份特征中，是否存在兽医；
   * 任一担保人是兽医，则设置医师必填。
   * 所有担保人都不是兽医，则检查诊疗许可证是否上传，若已上传，则医师证非必填，否则医师证必填。
   */
  const setDoctorIsRequired = () => {
    //所有担保人特征的模板ID
    let ganrantorArr=rightIndexs.value?.filter(it=>it.modelDataFormId?.indexOf(ganrantorIdentityDataFormId)>-1);
    if(ganrantorArr && ganrantorArr.length>0){
     let allFeatures='';//保存所有担保人的身份特征
     ganrantorArr.forEach(item=>{
      let values=insThis[item.modelDataFormId]?.getValue('petproject040');//取担保人的身份特征
      if(values) allFeatures+=values+',';
     }) 
     if(allFeatures.indexOf('01')>-1){//任一担保人是兽医
        state.isDoctor=true;
        insThis[doctorDataFormId]?.setItemRequired("modelFileId",true);
      }
      else{//都不是兽医，检查诊疗许可证是否上传
        state.isDoctor=false;
         //诊疗许可证里面上传了证件，则医师证非必填，否则，医师证必填
        let noFile= getFileListByJson(insThis[treatDataFormId]?.getValue("modelFileId")).length==0;
        insThis[doctorDataFormId]?.setItemRequired("modelFileId",noFile);
      }
    }
  }
  const subjectInfo=ref(null);
  const setSubjectInfo=(info)=>{
    subjectInfo.value=info;
  }

  //表单校验：跑批前的指标详情必填校验
  const handleAllValidates = async () => {
    let unPass=[];//校验不通过的模板ID
    let ids = rightIndexs.value.map(it=>it.modelDataFormId); //ids 里面保存所有需要进行表单校验的模板ID    
    ids=ids.filter(it=>it && it!=houseDataFormId.value && it != rentHouseDataFormId);//排除房产列表、租房合同

    if(insThis[doctorDataFormId].getValue("modelFileId")=='[]'){
        insThis[doctorDataFormId].setValue("modelFileId",null);
         nextTick(()=>{
           insThis[localDataFormId].validate()
        })
    }
    if(insThis[localDataFormId].getValue("modelFileId")=='[]'){
        insThis[localDataFormId].setValue("modelFileId",null);
        nextTick(()=>{
           insThis[localDataFormId].validate()
        }) 
    }

    await nextTick();
   
    // 1. 生成所有validate调用的Promise数组
    const promiseList = ids.map((item) => {
      return insThis[item].validate((err)=>{
        if(err){
          unPass.push(item);
          console.log(`${item}表单校验不通过`)
        }
      }, {}, true).catch(err=>{
        
      });
    });

    // 2. 等待所有异步校验完成（无论成功/失败）
    await Promise.allSettled(promiseList); 
    return unPass; // 返回所有不通过的结果
  }; 
 
  const handleSaveData = (petModelType,infoArr,resolve,reject,showTips,isSubmit) => {
    _this.$openLoading('正在保存风险模型数据...');
    //数据入库，执行跑批
    _this.$rest.post(`/pre/projCredit/risk/pet/saveAsRateSysPetModelDetails/${props.procId}/${props.projManageId}/${props.modelCode}/${petModelType}`,  {list:infoArr}, {}, 'pre').then(res=>{
      if(res.code=="00000000" && res.data && res.data.length>0){
          _this.$closeLoading();
          state.hasInitMenu=false;
          leftIndexs.value=[];
          rightIndexs.value=[];

          nextTick(()=>{
            leftIndexs.value=res.data;
            fmtPageData();
            if(res.data[0] && res.data[0].children && res.data[0].children.length>0){
                state.resultModelInfoId=res.data[0].children[0].modelInfoId;
                state.hasInitMenu=true;
                state.showReport=true;
                props.getSubRegionComponent&&props.getSubRegionComponent("TaskFile")&&props.getSubRegionComponent("TaskFile").refreshDoc&&props.getSubRegionComponent("TaskFile").refreshDoc()
                props.getSubRegionComponent&&props.getSubRegionComponent("ProjCreditDocList")&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc&&props.getSubRegionComponent("ProjCreditDocList").refreshDoc()
                showTips && _this.$Message.success('获取最新指标值成功');
                return resolve();
            }else{
                _this.$closeLoading();
              _this.$Message.warn('宠物模型数据执行出错，基础信息数据为空');
              return reject();
            }
          })
          
      } else {
        _this.$Message.warn(res?.message || "宠物模型数据执行出错，基础信息数据为空");
        _this.$closeLoading();
        return reject();
      }
    }).catch(err=>{
      console.error(err,'宠物模型数据更新保存发生错误:'+err.message);
      _this.$Message.warn('宠物模型数据更新保存发生错误');
      _this.$closeLoading();
      return reject();
    });
  }
  


  //下一步 调用跑批
  const goNext = async (showTips=false,isSubmit=false) => {
    state.changeProjModelInfoId=null;//置空切换项目时用到的全局modelInfoId
    //指标详情必填校验
    let unPass= await handleAllValidates();
    if(unPass.length>0){
      _this.$Message.warn('宠物模型-请输入必填项');
      return Promise.reject();
    }

    let petModelType='';//petModelType:"cust"(小程序)、“proj”（首岗/业端）、"credit"(信审)
    if(tool.isCreditor(props.taskDefKey)){
      petModelType="credit" //信审
    }else if(tool.isPromoter(props.taskDefKey)){
      petModelType="proj" //首岗/业端
    }
    if(!petModelType){
      _this.$Message.warn('当前用户非首岗发起人、也非信审经理,无法调用宠物模型数据！');
      return Promise.reject();
    }

    //健壮性处理：projManageId、modelCode 非法数据情况
    if(!props.projManageId || !props.modelCode){
      _this.$Message.warn('参数错误,无法执行宠物模型跑批');
      return Promise.reject();
    }
    let infoArr=[];
    rightIndexs.value.forEach(item=>{
      if(insThis[item.modelDataFormId]){
        infoArr.push({key:item.modelDataFormId,data:insThis[item.modelDataFormId].getData()})
      }
    })
    if((state.showReport || props.showModelResult) && tool.isCreditOther(props.taskDefKey) ) {
      infoArr.push({key:'credit-riskModelItemPetConfig',data:insThis.voList?.getData()})//报表结论数据
    }
    if(subjectInfo.value){
      infoArr.push({key:'subjectInfo',data:subjectInfo.value})
    }
    return new Promise(async (resolve, reject) => { 
      //校验担保人的信息是否与申请信息中的担保人信息一致
       _this.$rest.post(`/pre/projCredit/risk/pet/checkGuaranteeSavePetModel/${props.procId}/${props.projManageId}/${props.modelCode}/${petModelType}`,  {list:infoArr}, {}, 'pre').then(async res=>{
        //data 为空，直接走跑批逻辑，否则先提示，再走跑批
        if(res.data){
          _this.$Message.warn("宠物模型:"+res.data);
        }        
        return await handleSaveData(petModelType,infoArr,resolve,reject,showTips,isSubmit);
       })
    })
  }
  const tempSave = async (showTips=false,isSubmit=false) => {
    return await goNext(showTips,isSubmit);
  }

  //切换项目的时候，把接口中的数据，覆盖到页面上，且不做自动保存
  const changeProject = (modelInfoId) => {
    let keys=rightIndexs.value.map(it=>it.modelDataFormId);
    state.changeProjModelInfoId=modelInfoId;
    keys.forEach(id=>{
       insThis[id].refresh();
    })
  }
  
  //房产面积动态赋值
  const tableOnChange = (record,code) => {
    if(code=='petproject043' || code=='petproject044'){
      let value=record.petproject043 * record.petproject044 * 0.7
       insThis[houseDataFormId.value].setCellData(record.__key, 'petproject047',Number(value).toFixed(2));
    }
  }
  //是否需要替换为模板中配置的码值
  const tempResultDic=[{itemName:'通过',itemNo:'01'},{itemName:'不通过',itemNo:'02'}]
  const tempResultDic2=[{itemName:'有',itemNo:'01'},{itemName:'无',itemNo:'02'}]
  /**
   * 【信审审批结论 】与【业端模型结论】对比，不一致，则修改后审批结论所在行高高展示;
      发起岗:可编辑【澄清】字段&可点击【下一步】&【一键重置】按钮按钮
      信审经办:可编辑【信审审批结论】【澄清】字段&可点击【下一步】&【一键重置】按钮
      。其他岗:仅查看&置灰操作按钮=>
      指标结论=通过，展示内容同【业端模型结论】一致，不可编辑;
      模型结论=不通过&当前操作人为信审经办，指标结论字段展示通过、不通过(默认选中)，可编辑;
   * 
   */
  const styleObj={width:'280px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',display:'block'};
  //跑批结论表
  const resultFormReady = (voList) => {
    insThis.voList=voList;
    insThis.voList.setColumnWidth(['indexValue'],'280px');
    insThis.voList.setColumnWidth(['catalogName','dataDescribe','creditReviewResult'],'220px');
    insThis.voList.setColumnWidth(['creditReviewRemake'],'300px')
    insThis.voList.setColumnWidth(['remark'],'300px')
    //indexValue：业务模型结论
    insThis.voList.setColumnTemplate("indexValue",(text,record,i, e)=>{
      let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
      style = { ...styleObj, ...style };
      if(record.dataDescribe=='房产证（若有）'){
         if(text=='01'){
           return "指标结论：有";
         }else if(text=='02'){
           return "指标结论：无";
         }else {
          return '指标结论：-'
         }
      }
      else{
          if(text=='01'){//通过
          return "指标结论：通过"
        }else if(text=='02'){//不通过
          return <div >
            <div >指标结论：<span style={{color:'red'}}>不通过</span></div>
            <AutoTooltip title={record.modelMassage||''} overlayStyle={{whiteSpace:'pre-wrap'}} ><div style={style}>提示语:<span>{record.modelMassage||'-'}</span></div></AutoTooltip>
            <div>动作要求：<span>{record.modelAction ||'-'}</span></div>
            </div>
        }else{
          return '-'
        }        
      }     
    })

    //权限判断：信审经办 支持编辑跑批结论表
    if(tool.isCreditor(props.taskDefKey) && !props.readOnly ){
     insThis.voList.setColumnsEditMode(["creditReviewRemake"]);//审端澄清字段可编辑
    }

    //权限判断：仅发起岗 支持编辑跑批结论表
    if(tool.isPromoter(props.taskDefKey) && !props.readOnly ){
     insThis.voList.setColumnsEditMode(["remark"]);//业端澄清字段可编辑
     insThis.voList.setColumnVisible('creditReviewResult', false);
     insThis.voList.setColumnVisible('creditReviewRemake', false);
    } else if(tool.isPromoter(props.taskDefKey)){
     insThis.voList.setColumnVisible('creditReviewResult', false);
     insThis.voList.setColumnVisible('creditReviewRemake', false);
    }

    //creditReviewResult：信审审批结论（仅信审可编辑）
    insThis.voList.setColumnTemplate("creditReviewResult",(text,record)=>{
      if(record.dataDescribe=='房产证（若有）'){
         if(text=='01'){
           return "指标结论：有";
         }else if(text=='02'){ 
           //信审结论为空的时候，不区分岗位节点，复用业端结论，否则展示后端返回的结论值
          if(!record.creditReviewResult) record.creditReviewResult='02';//模型结论=不通过&当前操作人为信审经办，【信审审批结论】字段展示通过、不通过(默认选中不通过)，可编辑;
          return <div style={{width:'220px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',display:'block'}}>指标结论：<RadioBox disabled={props.readOnly || !tool.isCreditor(props.taskDefKey)} options={tempResultDic2} optionName={"itemName"} optionField={"itemNo"} v-model:value={record.creditReviewResult} onChange={(value)=>{record.creditReviewResult=value;showHighlight(value,record);}}/></div>
         }else {
          return '指标结论：-'
         }
      } else if(record.dataDescribe=='商务条件-增信措施'){
        return '指标结论：-'
      } else {
        if(record.indexValue=='01'){//通过
          return "指标结论：通过"
        }else if(record.indexValue=='02'){//不通过
          //信审结论为空的时候，不区分岗位节点，复用业端结论，否则展示后端返回的结论值
          if(!record.creditReviewResult) record.creditReviewResult='02';//模型结论=不通过&当前操作人为信审经办，【信审审批结论】字段展示通过、不通过(默认选中不通过)，可编辑;
          return <div style={{width:'220px',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis',display:'block'}}>指标结论：<RadioBox disabled={props.readOnly || !tool.isCreditor(props.taskDefKey)} options={tempResultDic} optionName={"itemName"} optionField={"itemNo"} v-model:value={record.creditReviewResult} onChange={(value)=>{record.creditReviewResult=value;showHighlight(value,record);}}/></div>
        }else{
          return '-'
        }     
      }
    })      
    insThis.voList.setMergeColumns(['catalogName'])
  }

  const resultDataReady = (voList) => {
    insThis.voList=voList;

    //高亮整行
    let allRows=insThis.voList.getData();
    allRows && allRows.forEach(row=>{
      //条件待修正，正常数据应该不存在喜神审批结论为空的情况
      if(row.indexValue=='02' &&  row.creditReviewResult=='01'){
         insThis.voList && insThis.voList.setRowClass(row.__key, 'petHighlight');
      }
      else{
        insThis.voList && insThis.voList.setRowClass(row.__key, 'petNoHighlight');
      }
    })

  }

  //【信审审批结论 】与【业端模型结论】对比，不一致，则修改后审批结论所在行高亮展示；
  const showHighlight = (value,row) => {
    //条件待修正，正常数据应该不存在喜神审批结论为空的情况
    if(row.indexValue=='02' &&  row.creditReviewResult=='01'){
      insThis.voList && insThis.voList.setRowClass(row.__key, 'petHighlight');
    }else{
      insThis.voList && insThis.voList.setRowClass(row.__key, 'petNoHighlight');
    }
  }
  

  //一键重置 评审结论表
  const resetResult = () => {
    //更新掉输入的 creditReviewResult、creditReviewRemake、remark
    let allData = insThis.voList.getData();
    //业端
    if(tool.isPromoter(props.taskDefKey) && !props.readOnly ){
      allData = allData.filter(it => it.remark);
      allData.forEach((record, i) => {
        insThis.voList.setCellData(record.__key, 'remark',null);
        insThis.voList && insThis.voList.setRowClass(record.__key, 'petNoHighlight');
      })
    }
    //审批
    if(tool.isCreditor(props.taskDefKey) && !props.readOnly ){
      allData = allData.filter(it => it.creditReviewResult || it.creditReviewRemake);
      allData.forEach((record, i) => {
        insThis.voList.setCellData(record.__key, 'creditReviewResult',null);
        insThis.voList.setCellData(record.__key, 'creditReviewRemake',null);
        insThis.voList && insThis.voList.setRowClass(record.__key, 'petNoHighlight');
      })
    }
  }

  //营业执照OCR（单文件上传）
  const businessOCR = (fileId,modelDataFormId) => {
    _this.$openLoading('营业执照识别中，请稍候...');
    _this.$rest.post(`/ocr/getBusinessLicenseRes`, { fileId: fileId },undefined,"pre")
    .then(res => {
      _this.$closeLoading();
      if (res && res.code==200) {
        let info=res.data;
        //根据最新的ORC数据，回写到页面中
        if(info){
          if(info.date){ 
            let date=dayjs(info.date.replace('年',"").replace('月',"").replace('日',"")).format("YYYY-MM-DD") ;
            date=date!='Invalid Date'?date:null;
            insThis[modelDataFormId].setValue("petproject002",date);//成立日期
          }
          if(info.name) insThis[modelDataFormId].setValue("petproject001",info.name);//企业名称
          if(info.pers) insThis[modelDataFormId].setValue("petproject003",info.pers);//法代
          if(info.addr) insThis[modelDataFormId].setValue("petproject004",info.addr);//住所地址（经营场所）
          if(info.scope) insThis[modelDataFormId].setValue("petproject009",info.scope);//经营范围
        }       
      } else {
          _this.$Message.warn('营业执照OCR识别失败');
      }
    })
    .catch(error => {
        console.log('营业执照OCR识别发生错误',error);
        _this.$closeLoading();
    })
  }
  
  //营业执照上传后的回调
  const businessUploadChange=(handleType, file, obj)=> {   
    if (handleType == 'done') {
      if (obj.fileList && obj.fileList.length > 0) {
        let item=obj.fileList.filter(it=>it.response)[0].response.data;//单文件上传
        const {fileId,name}=item;
        businessOCR(fileId,obj.modelDataFormId);
        state.fileList1=[{fileId,name}];
        insThis[obj.modelDataFormId].setValue("modelFileId",JSON.stringify(state.fileList1));
      }
    }
    else if(handleType=='removed'){//移除
      let fileId = file.fileId || file.response.data.fileId;
      //deleteManifestFile(fileId);
      state.fileList1 = state.fileList1.filter(t => t.fileId !== fileId);
      insThis[obj.modelDataFormId].setValue("modelFileId",JSON.stringify(state.fileList1));
    }
  }

  const deleteManifestFile = (manifestId) => {
    _this.$rest.post(`/contractIssue/contractData/manifest/delete/${manifestId}`, { contextPath: 'mid' },undefined,"mid")
    .then(res => {
      if (res) {
        _this.$Message.success('图片已删除')
      } else {
          _this.$Message.error(langData.base.appframe.common.saveFailed)
      }
    })
    .catch(error => {
        // 处理异常
    })
  }
  //文件预览或下载
  const previewFile=(file)=>{
    let fileId = file ? file.fileId : '';
    //刚上传的时候，fileId 在response.data里面
    if(!fileId && file?.response?.data && file?.response?.data){
      fileId=file?.response?.data.fileId;
    }
    if(file.name?.indexOf('.xls')>-1 || file.name?.indexOf('.xlsx')>-1){
        _this.$rest.download(`/file/opr/downloadFileByFileId/${fileId}`, 'get' ,{},{},{},'config');
    }else{
      _this.$previewDocument({fileId:fileId,fileName: file.name})
    }
  }

  //身份证ORC（2个文件上传）
  const ganrantorOCR = (headPicFileId,nationalPicFileId,modelDataFormId) => {
    _this.$openLoading('身份证识别中,请稍候...');
    _this.$rest.post(`/ocr/getIdCardRes`, { headPicFileId:headPicFileId, nationalPicFileId:nationalPicFileId },undefined,"pre")
    .then(res => {
      _this.$closeLoading();
      if (res && res.code==200) {
        let info=res.data;
        let dates=info.expiryDate?.split('-');
        //根据最新的ORC数据，回写到页面中
        if(info.userName){
          insThis[modelDataFormId].setValue("petproject369",info.userName);
        }
        if(info.idCard){
          insThis[modelDataFormId].setValue("petproject370",info.idCard);
        } 
        if(dates && dates.length>=1 && dates[0]){
          insThis[modelDataFormId].setValue("petproject372",dayjs(dates[0]).format("YYYY-MM-DD"));
        }
        if(dates && dates.length==2 && dates[1]){
          if(dates[1]=='永久' || dates[1]=='长期')  dates[1]='2099-12-31';          
          insThis[modelDataFormId].setValue("petproject373",dayjs(dates[1]).format("YYYY-MM-DD"));
        }
        
      } else {
          _this.$Message.info('未识别到有效数据')
      }
    })
    .catch(error => {
        // 处理异常
        console.log('ocr/getIdCardRes error:',error);
        _this.$closeLoading();
    })
  }

  //身份证-正面
  const guarantorFrontUploadChange=(handleType, file, obj)=> {   
    if (handleType == 'done') {
      if (obj.fileList && obj.fileList.length > 0) {
        let item=obj.fileList.filter(it=>it.response)[0].response.data;//单文件上传             
        const {fileId,name}=item;
        state.ganrantorFileList[obj.modelDataFormId].frontFileList=[{fileId,name}];
        //身份证正反，存入的时候对象，不是数组
        let fileObj={front:state.ganrantorFileList[obj.modelDataFormId].frontFileList,back:state.ganrantorFileList[obj.modelDataFormId].backFileList}
        insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(fileObj));

        //判断前后照片都上传的时候，自动执行OCR
        if(state.ganrantorFileList[obj.modelDataFormId]?.backFileList?.length==1){
          ganrantorOCR(state.ganrantorFileList[obj.modelDataFormId].frontFileList[0].fileId,state.ganrantorFileList[obj.modelDataFormId].backFileList[0].fileId,obj.modelDataFormId);
        }
      }
    }
    else if(handleType=='removed'){//移除
      let fileId = file.fileId || file.response.data[0].fileId;
      //deleteManifestFile(fileId);
      state.ganrantorFileList[obj.modelDataFormId].frontFileList = state.ganrantorFileList[obj.modelDataFormId].frontFileList.filter(t => t.fileId !== fileId);

      let fileObj={front:state.ganrantorFileList[obj.modelDataFormId].frontFileList,back:state.ganrantorFileList[obj.modelDataFormId].backFileList}
      insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(fileObj));
    }
  }

  //身份证-背面
  const guarantorBackUploadChange=(handleType, file, obj)=> {   
    if (handleType == 'done') {
      if (obj.fileList && obj.fileList.length > 0) {
        let item=obj.fileList.filter(it=>it.response)[0].response.data;//单文件上传
        const {fileId,name}=item;
        state.ganrantorFileList[obj.modelDataFormId].backFileList=[{fileId,name}];
        let fileObj={front:state.ganrantorFileList[obj.modelDataFormId].frontFileList,back:state.ganrantorFileList[obj.modelDataFormId].backFileList};
        insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(fileObj));
        //判断前后照片都上传的时候，自动执行OCR
        if(state.ganrantorFileList[obj.modelDataFormId]?.frontFileList?.length==1){
          ganrantorOCR(state.ganrantorFileList[obj.modelDataFormId].frontFileList[0].fileId,state.ganrantorFileList[obj.modelDataFormId].backFileList[0].fileId,obj.modelDataFormId);
        }
      }
    }
    else if(handleType=='removed'){//移除
      let fileId = file.fileId || file.response.data[0].fileId;
      //deleteManifestFile(fileId);
      state.ganrantorFileList[obj.modelDataFormId].backFileList = state.ganrantorFileList[obj.modelDataFormId].backFileList.filter(t => t.fileId !== fileId);
      let allFileList=[{front:state.ganrantorFileList[obj.modelDataFormId].frontFileList,back:state.ganrantorFileList[obj.modelDataFormId].backFileList}]
      insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(allFileList));
    }
  }

  //诊疗许可证
  const treatLicenceUploadChange = (handleType, file, obj) => {
    if (handleType == 'done') {
      let allRes=obj.fileList.filter(it=>it.response);//多文件上传
      allRes.forEach(item=>{
        const resItem=item.response?.data;
        if(!resItem) return;
        const {fileId,name}=resItem
        if(state.treatLicenceFileList.filter(it=>it.fileId==fileId).length==0){//多文件上传，避免重复添加
          state.treatLicenceFileList.push({fileId,name});
        }       
        if(state.treatLicenceFileList.length>maxCount){
            state.treatLicenceFileList.splice(0,state.treatLicenceFileList.length-maxCount);
        }
        insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(state.treatLicenceFileList));
      })      
       setDoctorIsRequired(); 
       let hasLicense=state.treatLicenceFileList?.length>0;
       // 主动触发更新：宠物模型上传或删除许可证之后，同步更新许可证状态字段。
       eventBus.emit('petChangeLicense',hasLicense)
    }
    else if(handleType=='removed'){//移除
      let fileId = file.fileId || file.response.data.fileId;
      //deleteManifestFile(fileId);
      state.treatLicenceFileList = state.treatLicenceFileList.filter(t => t.fileId !== fileId);
      insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(state.treatLicenceFileList));

      setDoctorIsRequired(); 

       let hasLicense=state.treatLicenceFileList?.length>0;
       // 主动触发更新：宠物模型上传或删除许可证之后，同步更新许可证状态字段。
       eventBus.emit('petChangeLicense',hasLicense);
    }
  }
  
  //租房合同
  const rentContractUploadChange = (handleType, file, obj) => {
     if (handleType == 'done') {
      let allRes=obj.fileList.filter(it=>it.response);//多文件上传
      allRes.forEach(item=>{
        const resItem=item.response?.data;
        if(!resItem) return;
        const {fileId,name} = resItem;
        if(state.rentContractFileList.filter(it=>it.fileId==fileId).length==0){//多文件上传，避免重复添加
          state.rentContractFileList.push({fileId,name});
        }
         if(state.rentContractFileList.length>maxCount){
            state.rentContractFileList.splice(0,state.rentContractFileList.length-maxCount);
        }
        //给modelFileId赋值，用于数据存储 
        insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(state.rentContractFileList));
      }) 
    }
    else if(handleType=='removed'){//移除
      let fileId = file.fileId || file.response.data.fileId;
      //deleteManifestFile(fileId);
      state.rentContractFileList = state.rentContractFileList.filter(t => t.fileId !== fileId);
      insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(state.rentContractFileList));
    }
  }
  
  //营业执照（四要素校验）
  const licenseFormReady = (item) => {
    insThis[item.modelDataFormId].setValueReadonly("petproject010",true);//存续状态只读
    //营业执照OCR识别
    insThis[item.modelDataFormId].setItemTemplate("modelFileId", () => {
    let modelDataFormId=item.modelDataFormId;
     return  <Upload class="uploadModelField"
                disabled = {props.readOnly || !tool.isPromoter(props.taskDefKey)} contextPath={'config'} fileListNumber={1} showUploadList={true} fileList={state.fileList1}
                action={uploadUrl} onChange={(handleType, file, obj)=>{obj.modelDataFormId=modelDataFormId; businessUploadChange(handleType, file, obj)}}
                name="上传文件" customDocumentSuffix={['.png', '.jpg', '.gif']}
                data={(file)=>{return {fileName:file.name,multipartFile:file}}}
                handlePreviewEvent={previewFile}
                />
    })
  }

  //诊疗许可证
  const treatLicenceFormReady = (item) => {
     insThis[item.modelDataFormId].setItemTemplate("modelFileId", () => {
      let modelDataFormId=item.modelDataFormId;
     return  <Upload class="uploadModelField"
                disabled = {props.readOnly || !tool.isPromoter(props.taskDefKey)} contextPath={'config'} fileListNumber={maxCount} showUploadList={true} fileList={state.treatLicenceFileList}
                action={uploadUrl} onChange={(handleType, file, obj)=>{obj.modelDataFormId=modelDataFormId;  treatLicenceUploadChange(handleType, file, obj)}}
                name="上传文件" customDocumentSuffix={['.pdf', '.png', '.jpg', '.gif', '.doc', '.docx', '.xls', '.xlsx']}
                data={(file)=>{return {fileName:file.name,multipartFile:file}}}
                handlePreviewEvent={previewFile}
                />
    })
  }
  
  //租房合同
  const rentContractFormReady = (item) => {
     insThis[item.modelDataFormId].setItemTemplate("modelFileId", () => {
      let modelDataFormId=item.modelDataFormId;
     return  <Upload class="uploadModelField"
                disabled = {props.readOnly || !tool.isPromoter(props.taskDefKey)} contextPath={'config'} fileListNumber={maxCount} showUploadList={true} fileList={state.rentContractFileList}
                action={uploadUrl} onChange={(handleType, file, obj)=>{obj.modelDataFormId=modelDataFormId;  rentContractUploadChange(handleType, file, obj)}}
                name="上传文件" customDocumentSuffix={['.pdf', '.png', '.jpg', '.gif', '.doc', '.docx', '.xls', '.xlsx']}
                data={(file)=>{return {fileName:file.name,multipartFile:file}}}
                handlePreviewEvent={previewFile}
                />
    })
    // //租房到期日
    // insThis[item.modelDataFormId].setItemTemplate("petproject028",(text,record)=>{
    //   return tool.getDateStr(text)||'';
    // })
  }

  //身份特征切换
  const identityChange = (value,modelDataFormId) => {
    setDoctorIsRequired();
    //联动处理右边菜单
    let menuInfo=tool.getIndexByKey(leftIndexs,modelDataFormId);
    menuInfo.indexValue=value?value.split(','):[];
  }
  
  //担保人身份特征
  const featureFormReady = (item) => {        
    insThis[item.modelDataFormId].setItemVisible("modelFileId",false);//隐藏兽医证字段
  }
  
  //担保人身份证（三要素）
  const guarantorFormReady = (item) => {  
    let modelDataFormId=item.modelDataFormId;
    insThis[modelDataFormId].addValidate("checkIDNo", (value, object) => {
      return new Promise((resolve, reject) => {
          if (validateIDCard(value)) {
                resolve({ passed: true });
          } else {
              resolve({
                  passed: false,
                  message: "请输入18位正确的公民身份证号码",
                });
          }
        
      });
    });

     insThis[modelDataFormId].addValidate("checkPhone", (value, object) => {
      return new Promise((resolve, reject) => {
          if (tool.checkPhone(value)) {
                resolve({ passed: true });
          } else {
              resolve({
                  passed: false,
                  message: "请输入正确的手机号",
              });
          }
        
      });
    });

    //有效期开始日期必须在结束日期之前 petproject372
    insThis[modelDataFormId].addValidate('startDateChange', async (value, object) => {    
      let endDate=insThis[modelDataFormId].getValue("petproject373");
      endDate=endDate?Date.parse(endDate):null; 
      return new Promise((resolve, reject) => { 
        if (endDate && value && Date.parse(value) >= endDate) {
          resolve({
            passed: false,
            message: '有效期开始日期必须小于结束日期！'
          })
        }
        else {
          resolve({ passed: true })
        }
      })
    });

     //有效期开始日期必须在结束日期之前 petproject373
    insThis[modelDataFormId].addValidate('endDateChange', async (value, object) => {
      let startDate=insThis[modelDataFormId].getValue("petproject372");
      startDate=startDate?Date.parse(startDate):null;
      if(startDate)  await insThis[modelDataFormId].validateItem('petproject372');
      return new Promise((resolve, reject) => { 
        if (startDate && value && Date.parse(value) <= startDate) {
          resolve({
            passed: false,
            message: '有效期结束日期必须大于开始日期！'
          })
        } else {
          resolve({ passed: true })
        }
      })
    });

    //身份证OCR识别
    insThis[modelDataFormId].setItemTemplate("modelFileId", () => {  
    return  <><Upload class="uploadModelField"
                disabled = {props.readOnly || !tool.isPromoter(props.taskDefKey)} contextPath={'config'} fileListNumber={1} showUploadList={true} fileList={state.ganrantorFileList[item.modelDataFormId]?.frontFileList}
                action={uploadUrl}
                data={(file)=>{return {fileName:file.name,multipartFile:file}}}
                onChange={(handleType, file, obj)=>{obj.modelDataFormId=modelDataFormId; guarantorFrontUploadChange(handleType, file, obj)}}
                name="人像面" customDocumentSuffix={['.png', '.jpg', '.gif']}
                handlePreviewEvent={previewFile}
            />
               <Upload class="uploadModelField"
                disabled = {props.readOnly || !tool.isPromoter(props.taskDefKey)} contextPath={'config'} fileListNumber={1} showUploadList={true} fileList={state.ganrantorFileList[item.modelDataFormId]?.backFileList}
                action={uploadUrl}
                data={(file)=>{return {fileName:file.name,multipartFile:file}}}
                onChange={(handleType, file, obj)=>{obj.modelDataFormId=modelDataFormId; guarantorBackUploadChange(handleType, file, obj)}}
                name="国徽面" customDocumentSuffix={['.png', '.jpg', '.gif']}
                handlePreviewEvent={previewFile}
      />
      </>
    })
  }

  //现场照片
  const localPhotoUploadChange = (handleType, file, obj) => {
     if (handleType == 'done') {
      let allRes=obj.fileList.filter(it=>it.response);//多文件上传
      allRes.forEach(item=>{
        const resItem=item.response?.data;
        if(!resItem) return;
        const {fileId,name}=resItem;
        if(!state.localPhotoFileList) state.localPhotoFileList=[];
        if(state.localPhotoFileList.filter(it=>it.fileId==fileId).length==0){//多文件上传，避免重复添加
          state.localPhotoFileList.push({fileId,name});
        } 
        if(state.localPhotoFileList.length>maxCount){
          state.localPhotoFileList.splice(0,state.localPhotoFileList.length-maxCount)
        }
        //给modelFileId赋值，用于数据存储
        insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(state.localPhotoFileList));
      }) 
    }
    else if(handleType=='removed'){//移除
      let fileId = file.fileId || file.response.data.fileId;
      //deleteManifestFile(fileId);
      state.localPhotoFileList = state.localPhotoFileList.filter(t => t.fileId !== fileId);
      insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(state.localPhotoFileList));
    }
  }
  //现场照片
  const localPhotoFromReady = (item) => {
     insThis[item.modelDataFormId].setItemTemplate("modelFileId", () => {
      let modelDataFormId=item.modelDataFormId;
      return  <Upload class="uploadModelField"
                disabled = {props.readOnly || !tool.isPromoter(props.taskDefKey)} contextPath={'config'} fileListNumber={maxCount} showUploadList={true} fileList={state.localPhotoFileList}
                action={uploadUrl} onChange={(handleType, file, obj)=>{obj.modelDataFormId=modelDataFormId;  localPhotoUploadChange(handleType, file, obj)}}
                name="上传文件" customDocumentSuffix={['.pdf', '.png', '.jpg', '.gif', '.doc', '.docx', '.xls', '.xlsx']}
                data={(file)=>{return {fileName:file.name,multipartFile:file}}}
                handlePreviewEvent={previewFile}
                />
      })
  }  

  //医师证
  const doctorLicenceUploadChange = (handleType, file, obj) => {
     if (handleType == 'done') {
      let allRes=obj.fileList.filter(it=>it.response);//多文件上传
      allRes.forEach(item=>{
        const resItem=item.response?.data;
        if(!resItem) return;
        const {fileId,name} = resItem;
        if(!state.doctorFileList) state.doctorFileList=[];
        if(state.doctorFileList.filter(it=>it.fileId==fileId).length==0){//多文件上传，避免重复添加
          state.doctorFileList.push({fileId,name});
        }
        if(state.doctorFileList.length>maxCount){
          state.doctorFileList.splice(0,state.doctorFileList.length-maxCount)
        }
        //给modelFileId赋值，用于数据存储
        insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(state.doctorFileList));
      }) 
    }
    else if(handleType=='removed'){//移除
      let fileId = file.fileId || file.response.data.fileId;
      //deleteManifestFile(fileId);
      state.doctorFileList = state.doctorFileList.filter(t => t.fileId !== fileId);
      insThis[obj.modelDataFormId].setValue('modelFileId',JSON.stringify(state.doctorFileList));
    }
  }

  //医师证
  const doctorLicenceFromReady = (item) => {
     insThis[item.modelDataFormId].setItemTemplate("modelFileId", () => {
      let modelDataFormId=item.modelDataFormId;
      return  <Upload class="uploadModelField"
                disabled = {props.readOnly || !tool.isPromoter(props.taskDefKey)} contextPath={'config'} fileListNumber={maxCount} showUploadList={true} fileList={state.doctorFileList}
                action={uploadUrl} onChange={(handleType, file, obj)=>{obj.modelDataFormId=modelDataFormId;  doctorLicenceUploadChange(handleType, file, obj)}}
                name="上传文件" customDocumentSuffix={['.pdf', '.png', '.jpg', '.gif', '.doc', '.docx', '.xls', '.xlsx']}
                data={(file)=>{return {fileName:file.name,multipartFile:file}}}
                handlePreviewEvent={previewFile}
                />
      })
  }
  
  //房产证-删除一行
  const deleteRow = () => {    
    const rows = insThis[houseDataFormId.value].getSelectedRows();
    if (rows.length === 0) {
      _this.$Message.warn('请至少选中一条记录');
    } else {
        insThis[houseDataFormId.value].removeRows(rows)
      // _this.$Modal.confirm({
      //   title: '提示',
      //   content: '是否确认删除？',
      //   okText: '确定',
      //   onOk: () => {  
      //       insThis[houseDataFormId.value].removeRows(rows)
      //       console.log(rows)
      //     }
      // });
    }
  }


  //房产证-上传
  const housePhotoUploadChange = (handleType, file, obj) => {
    if (handleType == 'done') {
      let allRes=obj.fileList.filter(it=>it.response);//多文件上传
      allRes.forEach(item=>{
        const resItem=item.response?.data;
        if(!resItem) return;
        const {fileId,name}= resItem;
        // state.housePhotoFileList.push(resItem); 
        insThis[obj.modelDataFormId].addRow({
          petproject050:'',//产权人
          petproject045:'',//地址
          petproject043:0,//面积
          petproject044:0,//单价
          petproject047:0,//房产价值
          modelFileId:JSON.stringify({fileId,name}) //房产证文件
        });
       })
    }
    else if(handleType=='removed'){//移除
      let fileId = file.fileId || file.response.data.fileId;
      //deleteManifestFile(fileId);
      state.housePhotoFileList = state.housePhotoFileList.filter(t => t.fileId !== fileId);
    }
  }

  //指标详情，对应的是列表（房产证）
  const tableFormReady = (voList,item) => {    
    insThis[item.modelDataFormId]=voList;

    insThis[item.modelDataFormId].addTemplate([<Upload
      key={Math.uuid()}
      action={uploadUrl}
      name={'上传房产证'}
      classType={'primary'}
      disabled = {props.readOnly || !tool.isPromoter(props.taskDefKey)} contextPath={'config'} fileListNumber={1} showUploadList={false}
      fileList={[]}
      onChange={(handleType, file, obj)=>{obj.modelDataFormId=item.modelDataFormId; housePhotoUploadChange(handleType, file, obj)}}
      customDocumentSuffix={['.pdf', '.png', '.jpg', '.gif', '.doc', '.docx', '.xls', '.xlsx']}
      data={(file)=>{return {fileName:file.name,multipartFile:file}}}
      handlePreviewEvent={previewFile}
    />
  ])

   insThis[item.modelDataFormId].addButton(
    [
      {
        name: '移除',
        type: 'primary',
        selectBind:true,
        onClick:deleteRow,
        disabled :props.readOnly || !tool.isPromoter(props.taskDefKey)
      }
    ]
    )

  //房产回写
  insThis[item.modelDataFormId].setColumnTemplate("modelFileId",(text,record,index)=>{
    let fileInfo=record.modelFileId?JSON.parse(record.modelFileId):null;
     return fileInfo ?<AutoTooltip title={fileInfo.name}>
            <a onClick={() => {previewFile(fileInfo) }}>{fileInfo.name}</a>
          </AutoTooltip> :''
  })

  //房产价值计算
   insThis[item.modelDataFormId].setColumnTemplate("petproject047",(text,record,index)=>{
    let result=record.petproject044 * record.petproject043 * 0.7;   
    return result;
  })

  //房产列表-校验面积和单价
  insThis[item.modelDataFormId].addValidate('checkHouseArea', (value, object) => {
      return new Promise((resolve, reject) => {
        if (value==null||parseFloat(value) > 0) {
          resolve({passed:true})
        }else{
          resolve({
            passed: false,
            message: '必须为正数'
          })
        }
      })
    });
    //房产价值只读
    insThis[item.modelDataFormId].setColumnsReadOnly('petproject047');
  }
    const tableDataReady = (voList,item) => {    
    insThis[item.modelDataFormId]=voList;    

    insThis[item.modelDataFormId].setColumnTemplate('petproject047',(text,record)=>{
      return Number(text).toFixed(2);
    })
  }


  // const zdFormReady = (item) => {
  //   insThis[item.modelDataFormId].setItemOnChange("petproject075",(text,record)=>{
  //     let menuInfo=tool.getIndexByKey(leftIndexs,zdDataFormId);
  //     menuInfo.indexValue=text; //联动处理右边菜单,格式处理
  //   })
  // }
  
  //根据指标值，返回对应的图标
  const getMenuStatusIco = (indexValue) => {
    switch (indexValue) { 
      case '01':
        return normalIcon;
      case '02':
        return exceptionIcon;
      // case '03':
      //   return unsuiteIcon;
      default:
        return defaultIcon;
    }
  }
  //从json中转换出文件列表信息，
  const getFileListByJson = (fileJson,indexName='宠物指标详情') => {
    let fileList=[];
    if(fileJson){
      try {
       fileList= JSON.parse(fileJson);
      } catch (error) {
        console.log(`${indexName}-文件Json转换失败`)
      }
    } 
    return fileList;
  }

  const getParams = (item) => {
    if(item.modelDataFormId && item.modelDataFormId.indexOf('_')>-1){
      return {modelInfoId:item.modelInfoId,extra:item.modelDataFormId};
    }
    return {modelInfoId:state.changeProjModelInfoId ||  item.modelInfoId};
  }
  
  //过滤并格式化右侧数据
  const fmtPageData = () => {
     leftIndexs.value.forEach((item,idx)=>{
      item.key='parent-'+idx;//用户菜单自动展开
      //过滤隐藏的指标
      if(item.children && item.children.length>0){
        item.children=item.children.filter(child=>child.isVisiable!=1);//是否可见 1:不可见
      }

      //基础信息 和 产品模块，有指标详情需要展示
      if(item.label=='基础信息' || item.label=='产品模块'){
        if(item.children && item.children.length>0){
          item.children.map(child=>{
            if((rightIndexs.value?.length==0 || rightIndexs.value.findIndex(it=>it.modelDataFormId==child.modelDataFormId)<0) && child.modelDataFormId){
              rightIndexs.value.push(child)
            }
          })
        }
      }
    })
  
    ganrantorsForm.value=[]; //用来保存担保人的dataFormId以及该表单是否已经加载完毕。
    let ganrantorList=rightIndexs.value?.filter(it=>it.modelDataFormId?.indexOf(ganrantorIdentityDataFormId)>-1);
    ganrantorList.forEach(it=>{
      ganrantorsForm.value.push({dataFormId:it.dataFormId,hasDataReady:false});
    })
    
  }

  //初始化页面数据  
  const initPage = () => {
    _this.$openLoading();
     _this.$rest.post(`/pre/projCredit/risk/pet/getAsRateSysModelpetDetail/${props.procId}/${props.modelCode || 'petmodel'}`, {}, {}, 'pre').then(res=>{
       _this.$closeLoading();
        leftIndexs.value=res.data;
        fmtPageData();
        state.hasInitMenu=true;
    }).catch(err=>{
      console.error('宠物模型获取模型指标发生错误:'+err.message);
      _this.$Message.warn('宠物模型获取模型指标发生错误，请联系管理员');
      _this.$closeLoading();
    })
  }

  onBeforeMount(()=>{
    initPage();
  })
  onUnmounted(() => {
    Object.keys(insThis).map(key => {
      insThis[key] = null
    })
    insThis = null
    Object.keys(state).map(key => {
      state[key] = null
    })
    leftIndexs.value=null;
    rightIndexs.value=null;
  })
  defineExpose({
    tempSave,
    changeProject,
    setSubjectInfo
  })

  </script>
  
<style lang="less" scoped>
@import url('./style.less');
</style>