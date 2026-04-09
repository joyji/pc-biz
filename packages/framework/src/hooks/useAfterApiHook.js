import {
    Modal,
    rest,
    Message
} from '@amix/components/src/index'

 
// 跳转到客户详情
const openCustDetailPage = (_this, custId, checkAuth) => {
    _this.$rest.get('/cust/getCustTypeByCustId/' + custId, {},{},'after').then(res => {
        if (res.data) {
            // if (checkAuth && (!res.data.viewAuth ||res.data.viewAuth !== 'Y')) {
            //     Message.error('不具备客户查看权！');
            //     return;
            // }
            if (res.data.custType == 'CUST_INFO_PERSON') {
                _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/Individual/IndividualInfo', {
                    id: custId,
                    readOnly: true
                })
            } else if (res.data.custType == 'CUST_INFO_COMPANY') {
                _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
                    id: custId,
                    authCheck: true,
                    readOnly: true
                })
            }
        } else {
            // 处理异常
            Message.error('获取客户信息失败');
        }
    }).catch(error => {
        // 处理异常
        Message.error(error.message);
    })
}


// 跳转到合同详情
// contractStage 0 租中 1 租后 
// checkAuth 需要验证权限 Y
const openContractDetailPage = (_this, contractId, contractStage, checkAuth) => {
    let needCheckAuth = '0';
    if (checkAuth && checkAuth === 'Y') {
        needCheckAuth = '1';
    }
    _this.$rest.get('/contract/getContractInfoByContractId/' + contractId + '/' + needCheckAuth, {},{},'after').then(res => {
        if (res.data) {
            if (res.data.hasAuth) {
                _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
                    contractApplyId: res.data.contractInfo.contractApplyId,
                    contractStage: contractStage,
                    contractId: res.data.contractInfo.contractId,
                    supplierId: res.data.contractInfo.supplierId,
                    projNo: res.data.contractInfo.projNo,
                    projManageId: res.data.contractInfo.pmId,
                    custName: res.data.contractInfo.custName,
                    contractNo: res.data.contractInfo.contractNo,
                    custId: res.data.contractInfo.custId
                });
            } else {
                Message.error('不具备合同查看权！');
                return;
            }
        } else {
            // 处理异常
            Message.error('获取合同信息失败');
        }
    }).catch(error => {
        // 处理异常
        Message.error(error.message);
    })
}



// 跳转到合同详情
// contractStage 0 租中 1 租后 
// checkAuth 需要验证权限 Y
const openContractPage = (_this, contractId, checkAuth) => {
    let needCheckAuth = '0';
    if (checkAuth && checkAuth === 'Y') {
        needCheckAuth = '1';
    }
    _this.$rest.get('/contract/getContractInfoByContractId/' + contractId + '/' + needCheckAuth, {},{},'after').then(res => {
        if (res.data) {
            if (res.data.hasAuth) {
                _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
                    contractApplyId: res.data.contractInfo.contractApplyId,
                    contractStage: res.data.contractStage,
                    contractId: res.data.contractInfo.contractId,
                    supplierId: res.data.contractInfo.supplierId,
                    projNo: res.data.contractInfo.projNo,
                    projManageId: res.data.contractInfo.pmId,
                    custName: res.data.contractInfo.custName,
                    contractNo: res.data.contractInfo.contractNo,
                    custId: res.data.contractInfo.custId
                });
            } else {
                Message.error('不具备合同查看权！');
                return;
            }
        } else {
            // 处理异常
            Message.error('获取合同信息失败');
        }
    }).catch(error => {
        // 处理异常
        Message.error(error.message);
    })
}

export {
    openContractPage,
    openCustDetailPage,
    openContractDetailPage
}