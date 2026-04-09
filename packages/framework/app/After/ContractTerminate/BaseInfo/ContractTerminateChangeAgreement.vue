<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>
 import ContractSignList from './ChangeAgreement/ContractSignList';
 import ContractSealList from './ChangeAgreement/ContractSealList';
import { ContractTemplateTable, ContractLayout } from '@amix/components'; // 选择合同模板组件

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param', 'readOnly', 'businessId', 'baseThis', 'saveWithoutValidate', 'settlementPlanRef', 'isHistTaskPage']);

const state = reactive({
    dataList: [],
    showRefreshBtn: false,
    generateContractBtn: true,
    showGenerateBtn: false,
});

const render = ref(null);

const contractTemplateTableRef = ref({});

const signListRef = ref();

const sealListRef = ref();

const formReady = (voList) => {
    _this.voList = voList;
}

// 生成合同
const generateContract = () => {
    if (state.generateContractBtn) {
        state.generateContractBtn = false;
        _this.$rest.get(`/esign/getSignOrder/${props.param.procId}/CONTRACT/CONTRACT_TERMINATE`, {}, null, 'mid')
            .then(res => {
                if (res.code === '00000000') {
                    const signOrder = res.data || 1;
                    const templates = [];
                    const templateArray = contractTemplateTableRef.value.getAllContractList();
                    for (const item of templateArray) {
                        const contractWordDetails = item?.contractWordDetail || [];
                        for (const contractWordDetail of contractWordDetails) {
                            const selecteds = contractWordDetail?.selecteds || [];
                            for (const selectedId of selecteds) {
                                const templateDetails = contractWordDetail?.templateDetail || []
                                for (const templateDetail of templateDetails) {
                                    if (templateDetail?.templateId === selectedId && templateDetail?.templateNo) {
                                        templates.push({
                                            tplNo: templateDetail?.templateNo, // 模版编号
                                            // tplNo: 'T202409250004',
                                            tplSubclass: contractWordDetail?.templateSubcategory, // 模版小类
                                            signOrder,
                                            onlineSigning: 'Y', // 是否线上签约
                                        })
                                    }
                                }
                            }
                        }
                    }
                    if (!props.settlementPlanRef.value.state.isShowCancel) {
                        _this.$Message.error('请先进行测算!');
                        state.generateContractBtn = true;
                        return
                    }
                    if (templates.length <= 0) {
                        _this.$Message.error('请先勾选合同模板!');
                        state.generateContractBtn = true;
                        return
                    }
                    const baseVoInfo = props.baseThis.voInfo;
                    const flowIdV = baseVoInfo && baseVoInfo.getValue('flowId'); // 流程编号
                    const contractIdV = baseVoInfo && baseVoInfo.getValue('contractApplyId');
                    const isStandardContractV = _this.voList.getValue('isStandardContract');
                    // if (!isStandardContractV) {
                    //     _this.$Message.error('请选择是否标准合同！');
                    //     state.generateContractBtn = true;
                    //     return
                    // }
                    _this.$openLoading('生成合同...');
                    _this.$rest.post('/terminate/batchGenerateContract', {
                        contractApplyId: contractIdV,
                        requestNo: flowIdV, // 流程编号
                        templateBaseFileDTOList: templates,
                    }, null, 'after').then(res => {
                        _this.$closeLoading();
                        state.generateContractBtn = true;
                        if (res.code === '00000000') {
                            _this.$Message.success('生成合同成功!');
                            signListRef.value.tableRefresh();
                            props.saveWithoutValidate(true);
                        } else {
                            _this.$Message.error(res?.message);
                        }
                    }).catch(err => {
                        _this.$closeLoading();
                        state.generateContractBtn = true;
                        _this.$Message.error(err?.message);
                        console.error(err);
                    });
                } else {
                    _this.$Message.error(langData.base.appframe.common.saveFailed);
                    state.generateContractBtn = true;
                }
            })
            .catch(error => {
                // 处理异常
                console.log('getDiySignOrder error:', error);
                state.generateContractBtn = true;
            })
    }
}

// 获取合同模版
const getContractList= (t,bizForm) => {
    const settlementPlanVoInfo = props.settlementPlanRef.value && props.settlementPlanRef.value._this.voInfo;
    const feetype2DeductionTypeV = settlementPlanVoInfo && settlementPlanVoInfo.getValue('feetype2DeductionType'); // 承租人保证金是否抵扣
    const feetype20DeductionTypeV = settlementPlanVoInfo && settlementPlanVoInfo.getValue('feetype20DeductionType'); // 第三方保证金是否抵扣
    state.dataList=[];
    t && _this.$openLoading('刷新合同模版...');
    _this.$rest.post('/terminate/getAllTemplate', { 
        bizForm,
        depositReductType: feetype2DeductionTypeV || '',
        thirdPartyDepositReduct: feetype20DeductionTypeV || '',
    }, undefined, 'after' )
        .then(res=>{
          if (res.code === '00000000') {
            state.dataList = res.data;
            contractTemplateTableRef.value && contractTemplateTableRef.value.refreshContract(res.data);
          } else {
            _this.$Message.error(res.msg);
          }
          _this.$closeLoading();
        })
        .catch(err=>{
          _this.$closeLoading();
          _this.$Message.error(`获取合同待选列表失败: ${err.message}`);
        });
}

onMounted(() => {
    getContractList(); // 初始化 state.dataList
    // 01发起人、02资产运营经理、04资产经理，对协议的编辑权限应该同发起人
    const taskDefKey = props.param.workflowTask.taskDefKey;
    const isTaskKey = [ 'ContractTerminate01', 'ContractTerminate02-1', 'ContractTerminate04'].includes(taskDefKey);
    let showSTitle=true;
    if(!isTaskKey){
      showSTitle=false;
    }
    const readOnly = props.isHistTaskPage ? props.isHistTaskPage : !isTaskKey;
    state.showRefreshBtn = props.isHistTaskPage ? !props.isHistTaskPage : isTaskKey;
    state.showGenerateBtn = props.isHistTaskPage ? !props.isHistTaskPage : isTaskKey;
    render.value= (
        <div>
            <DetailInfo
                dataFormId="terminate-isStandardContract"
                formReady={formReady}
                saveMessageEnable={false}
                contextPath="after"
                reading={readOnly}
                params={{businessId: props.businessId}}
            />
            <ContractLayout generateContractEvent={generateContract} withSealList={true} withGenerateBtn={state.showGenerateBtn} withRefreshBtn={state.showRefreshBtn} refreshTemplateEvent={() => getContractList(true)} readOnly={readOnly} showSTitle={showSTitle}>
                {{       
                templatetable: () => <ContractTemplateTable dataList={state.dataList} ref={contractTemplateTableRef} readOnly={readOnly} />,
                contactlist: () => <ContractSignList baseThis={props.baseThis} signStatus='INIT,FAILED' ref={signListRef} isHistTaskPage={props.isHistTaskPage} readOnly={readOnly} param={props.param} />,
                seallist: () => <ContractSealList baseThis={props.baseThis} ref={sealListRef} readOnly={readOnly} isHistTaskPage={props.isHistTaskPage} param={props.param} />
                }}
            </ContractLayout>
        </div>
    )
})

defineExpose({
    state,
    signListRef,
    sealListRef,
    _this,
    getContractList,
})
</script>
