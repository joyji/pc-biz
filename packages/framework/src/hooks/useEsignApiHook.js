import {
    Modal,
    rest,
    Message
} from '@amix/components/src/index'

 
// 刷新签约状态
const refreshSignStatus = (_this, contractDocumentId, signStatus, callback) => {
    if (signStatus === 'INIT' || signStatus === 'FAILED') {
        Message.error('仅已推送签约状态的数据可刷新签约状态');
        return;
    }
    Modal.confirm({
        title: '提示',
        content: '确定刷新签约状态吗?',
        onOk: () => {
            _this.$rest.get('/esign/refreshSignStatus/' + contractDocumentId, {},{},'mid')
                .then(res => {
                    if (res) {
                        Message.success('刷新成功');
                        if (callback) {
                            callback();
                        }
                    } else {
                        Message.success('刷新失败');
                    }
                })
                .catch(error => {
                    // 处理异常
                    Message.error(error.message);
                })
        }
    })
}


// 签约撤销
const revockEsign = (_this, contractDocumentId, signStatus, callback) => {
    _this.$Modal.confirm({
        title: '撤销签约确认',
        content: '确定撤销合同文件吗？',
        onOk: () => {
            _this.$rest.post('/esign/getSignBatchCount/' + contractDocumentId, {},{},'mid').then(res => {
                if (res) {
                    _this.$Modal.confirm({
                        title: '提示',
                        content: '将文件所属批次内[' + res.data + ']个文件全部撤销，是否确认？',
                        onOk: () => {
                            _this.$openLoading('签约撤销中...')
                            _this.$rest.post('/esign/cancelSignFlow', {
                                contractDocumentId
                            },{},'mid').then(res => {
                                if (res && callback) {
                                    if (res.code === '00000000') {
                                        callback();
                                    } else {
                                        Message.error(res.msg);
                                    }
                                }
                                _this.$closeLoading()
                            }).catch(error => {
                                // 处理异常
                                console.log('cancelSignFlow error:', error);
                                _this.$closeLoading()
                                Message.error(error.message)
                            })
                        }
                    });
                } else {
                    Message.error(res.msg)
                }
            }).catch(error => {
                // 处理异常
                console.log(error);
                Message.error(error.message)
            })
        }
    });
}

// 签约撤销
const revockEsignExtra = (_this, contractDocumentIdList, callback) => {
    _this.$Modal.confirm({
        title: '撤销签约确认',
        content: '确定撤销合同文件吗？',
        onOk: () => {
            _this.$rest.post('/esign/getSignBatchCountExtra', contractDocumentIdList,{},'mid').then(res => {
                if (res) {
                    _this.$Modal.confirm({
                        title: '提示',
                        content: '将文件所属批次内[' + res.data + ']个文件全部撤销，是否确认？',
                        onOk: () => {
                            _this.$openLoading('签约撤销中...')
                            _this.$rest.post('/esign/cancelSignFlowExtra', {
                                contractDocumentIdList:contractDocumentIdList
                            },{},'mid').then(res => {
                                if (res && callback) {
                                    if (res.code === '00000000') {
                                        callback();
                                    } else {
                                        Message.error(res.msg);
                                    }
                                }
                                _this.$closeLoading()
                            }).catch(error => {
                                // 处理异常
                                console.log('cancelSignFlow error:', error);
                                _this.$closeLoading()
                                Message.error(error.message)
                            })
                        }
                    });
                } else {
                    Message.error(res.msg)
                }
            }).catch(error => {
                // 处理异常
                console.log(error);
                Message.error(error.message)
            })
        }
    });
}

// 下载签约文件
const downloadSignFile = (baseFileIdList, zipFileName) => {
    if (baseFileIdList.length > 1) {
        rest.download('/esign/downloadZip', 'post', {
            baseFileIdList,
            zipFileName
        }, undefined, 'json');
    } else {
        rest.download('/esign/download/' + baseFileIdList[0], 'get', {});
    }
}

// 下载文件，如果是单个文件则直接下载，如果是多个文件则打包下载
const download = (_this, fileIdList, zipFileName, fileName) => {
    _this.$openLoading('下载中...')
    rest.download('/esign/download', 'post', {
        fileIdList,
        zipFileName,
        fileName
    }, undefined, 'json','Mid').then(res=>{
        _this.$closeLoading();
    }).catch((error) => {
        _this.$closeLoading();
        console.log(error);
    })
}

export {
    refreshSignStatus,
    revockEsign,
    revockEsignExtra,
    downloadSignFile,
    download
}