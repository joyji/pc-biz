/**
 * Created by apachechen on 2018/2/28.
 */
import printJS from 'print-js';
import * as rest from '@/lib/rest'
import {post} from '@/lib/rest'
import {parseParam} from '@/utils/common'
import {Message, Modal, Notify, openModal,TextArea,Button,Divider} from "@amix/components"
import profile from '../../../../profile'
import NextNodeInfoList from './NextNodeInfoList'
import SelectBackActivitys from './SelectBackActivitys'
import AddUserTaskInfo from './AddUserTaskInfo'
import CandidateList from './CandidateList'
import {cache} from '@amix/tools'
import ForwardNodeInfoList from './ForwardNodeInfoList'
import AbolishForm from './Common/Form/AbolishForm'
import ProjAbolishForm from './Common/Form/ProjAbolishForm.vue'
import BackFrontForm from './Common/Form/BackFrontForm.vue'
import DeliverToForm from './Common/Form/DeliverToForm.vue'
import NotifyForm from './Common/Form/NotifyForm.vue'
import TakeAdviceForm from './Common/Form/TakeAdviceForm.vue'
import CommentForm from './Common/Form/CommentForm.vue'
import successImg from './success.png';
import NextGateWayNodeList from './NextGateWayNodeList'
import WorkflowProcessorConfig from '../Processor.json'
import ProjectBackTrackForm from "./Common/Form/ProjectBackTrackForm.vue";
import ContractBackTrackForm from "./Common/Form/ContractBackTrackForm.vue";
import SignificantEventsBackTrackForm from './Common/Form/SignificantEventsBackTrackForm.vue'
// import { nextTick } from 'vue';
const errorPrompt = (title, content) => {
	Modal.error({
		okText: '确定',
		title,
		content
	})
}

const consultStatus = (taskId) => {
	return rest.get(`/workflow/task/consultStatus?taskId=${taskId}`,undefined,undefined,'workflow')
}

const feedbackStatus = (taskId) => {
	// 获取流程资源
	const feedbackStatusUrl = `/workflow/task/feedbackStatus?taskId=${taskId}`
	return rest.get(feedbackStatusUrl,undefined,undefined,'workflow')
}

// 决定流程的相关动作能够被执行
const consultBlockStatus = async ({taskId, closeLoading}) => {
	if (profile.consultAndBlockProcess) {
		const flag = await consultStatus(taskId)
		const feedbackStatusFlag = await feedbackStatus(taskId)
		if (!feedbackStatusFlag.data && !flag.data) {
			return !feedbackStatusFlag.data && !flag.data
		} else {
			Modal.info({
				title: '流程提示',
				content: '征询意见未反馈,暂不可操作'
			})
			closeLoading && closeLoading()
			return false
		}
	}
	return true
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.useTaskPoolModeSubmitModalDialog
 */
const useTaskPoolCommitModal = (title, content, taskId, comment, param) => {


	Modal.confirm({
		title,
		content,
		cancelText: langData.base.appframe.common.cancel,
		okText: langData.base.appframe.common.ok,
		onOk() {
			doCommit(taskId, comment, param)
		},
		onCancel() {
			const {closeLoading} = param
			closeLoading && closeLoading()
		}
	})
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.taskPoolModelSubmit
 * @param taskId
 */
const doCommit = (taskId, comment, param) => {
	const userId=cache.getUser().id;
	const {callBack, closeLoading, flexTabs, noRefresh,openLoading,conclusion} = param
	const params = {
		taskId,
		comment,
		userId,
		action:conclusion
	}

	openLoading&&openLoading()
	rest.post('/workflow/task/commit', params,undefined,'workflow').then((data) => {
		//0417注掉
		rest.post('/workflow/snapshot/save',{
			taskId:taskId,
			procId:param.procId,
			summary:param?.workflowTask?.workflowProc?.summary,
			snapShot:param.snapShot,
		},undefined,'workflow')
		closeLoading && closeLoading()
		callBack && callBack()
	
		/* 提交流程时刷新首页,存在问题:会自动回到首页.
		try {
			//不是从首页进来的流程提交，需要在提交后，异步刷新首页待办列表
			if(param.preId!='Home' && flexTabs){							 
				//页面上存在首页tab，需要刷新首页
				nextTick(()=>{
					if(flexTabs.getTabs().filter(it=>it.__id=='Home').length>0){
						flexTabs.refresh('Home');
					}
				})
			}			 
		} catch (error) {
			console.log('cb or refresh error:',error)
		}
		*/
		if (data && data.data) {
			let result = data.data;
			if(result.latestTasks&& result.latestTasks.length>0) {
				let modal = openModal(<div style={{marginTop:'30px'}}>{result.latestTasks.map(i=>{
					return (<div style={{display:'flex'}}>
							<img src={successImg} style={{height:'16px',width:'16px',margin:'3px 3px 0 0'}}/>
							<div style={{fontSize:'14px',color:'rgba(0,0,0,0.9)',fontWeight:600}}>{i.taskName+':'}</div>
							<div style={{fontSize:'14px',color:'rgba(0,0,0,0.9)',paddingLeft:'20px'}}>{i.ownerName}</div>
					</div>)
							})
					}</div>,{
					title:'提交下一步详情',
					width:'480px',
					footer:[
							<Button type="primary" onClick={() => {modal.close()}}>确定</Button>
					  ],
			})
			// Modal.success({
			//         title: langData.base.appframe.common.returnMessage,
			//         content: nextHandel,
			//         okText: langData.base.appframe.common.ok
			// })
			}else {
				let modal = openModal(<div style={{marginTop:'30px'}}>
					<div style={{display:'flex'}}>
					<img src={successImg} style={{height:'16px',width:'16px',margin:'3px 3px 0 0'}}/>
							<div style={{fontSize:'14px',color:'rgba(0,0,0,0.9)',fontWeight:600}}>{'结束'}</div>
					</div>
					</div>,{
					title:'提交下一步详情',
					width:'480px',
					footer:[
						<Button type="primary" onClick={() => {modal.close()}}>确定</Button>
					  ],
			})
			}
		}


	}).catch((error) => {
		closeLoading && closeLoading()

		errorPrompt(langData.base.appframe.common.taskSubmitError, error.message)
	})
}

const doCommitForManager = (taskId, comment, param) => {
	const {callBack, closeLoading, refresh} = param
	const userId=cache.getUser().id;
	const params = {
		taskId,
		comment,
		userId
	}
	rest.post('/workflow/manage/commit', params, undefined,'workflow').then(() => {
		closeLoading && closeLoading()
		callBack && callBack()


		Modal.success({
			title: langData.base.appframe.common.returnMessage,
			content: langData.base.appframe.common.submitSuccessful,
			okText: langData.base.appframe.common.ok
		})
		refresh && refresh()
	}).catch((error) => {
		closeLoading && closeLoading()

		errorPrompt(langData.base.appframe.common.taskSubmitError, error.message)
	})
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.nominatedPersonModel
 * @param taskId
 */
export const doCommitAssignee = (taskId, comment, assignee, param) => {
	const {callBack, closeLoading} = param
	const params = {
		taskId,
		comment,
		assignee
	}
	rest.post('/workflow/task/commitAssignee', params, undefined,'workflow').then(() => {
		closeLoading && closeLoading()
		callBack && callBack()


		Modal.success({
			okText: langData.base.appframe.common.ok,
			title: langData.base.appframe.common.taskSubmit,
			content: langData.base.appframe.common.taskSubmitSuccessful
		})
	}).catch((error) => {

		errorPrompt(langData.base.appframe.common.taskSubmitError, error.message)
		closeLoading && closeLoading()
	})
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.taskReturn
 * @param taskId
 */
const doBackFront = (taskId, dscTaskKey, comment,conclusion, param,modal,backReasonType,mistakeNumber) => {
	const {callBack, closeLoading,openLoading} = param;
	const userId=cache.getUser().id;
	const params = {
		taskId,
		dscTaskKey,
		comment,
		userId,
		action:conclusion,
		backReasonType,
		mistakeNumber
	}
	openLoading &&openLoading();
	rest.post('/workflow/task/backFront', params, undefined,'workflow').then(() => {
		closeLoading && closeLoading()
		callBack && callBack()
		modal.close&&modal.close()

		Modal.info({
			title: langData.base.appframe.common.taskReturn,
			content: langData.base.appframe.common.returnSuccessful,
			okText: langData.base.appframe.common.ok
		})
	}).catch((error) => {

		errorPrompt(langData.base.appframe.common.taskReturnError, error.message)
		closeLoading && closeLoading()
	})
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.taskReturnSpecifiedAcceptor
 * @param taskId
 */
const doBackFrontAssignee = (taskId, dscTaskKey, comment, assignee, param) => {
	const {callBack, closeLoading} = param

	const params = {
		taskId,
		dscTaskKey,
		comment,
		assignee
	}
	rest.post('/workflow/task/backFrontAssignee', params, undefined,'workflow').then(() => {
		closeLoading && closeLoading()
		callBack && callBack()


		Modal.info({
			title: langData.base.appframe.common.taskReturn,
			content: langData.base.appframe.common.taskReturnSuccessful,
			okText: langData.base.appframe.common.ok
		})
	}).catch((error) => {

		errorPrompt(langData.base.appframe.common.taskReturnError, error.message)
		closeLoading && closeLoading()
	})
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.taskDismiss
 * @param taskId
 */
const doBackOrigin = (taskId, comment, param,modal) => {
	const {callBack, closeLoading} = param;
	const userId=cache.getUser().id;
	const params = {
		taskId,
		comment,
		userId
	}
	rest.post('/workflow/task/backOrigin', params, undefined,'workflow').then(() => {
		closeLoading && closeLoading()
		callBack && callBack()
		modal.close&&modal.close()

		Modal.info({
			title: '流程退回',
			content: '流程退回成功',
			okText: langData.base.appframe.common.ok
		})
	}).catch((error) => {

		errorPrompt(langData.base.appframe.common.processRejectedError, error.message)
		closeLoading && closeLoading()
	})
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.taskReturnModify
 * @param taskId
 */
const doBackTrack = (taskId, dscTaskKey, comment,conclusion, param,modal,backReasonType,mistakeNumber) => {
	const {callBack, closeLoading} = param;
	const userId=cache.getUser().id;
	const params = {
		taskId,
		dscTaskKey,
		comment,
		userId,
		action:conclusion,
		backReasonType,
		mistakeNumber
	}
	rest.post('/workflow/task/backTrack', params, undefined,'workflow').then(() => {
		closeLoading && closeLoading()
		callBack && callBack()
		closeLoading && closeLoading()
		modal.close&&modal.close()

		Modal.info({
			title: langData.base.appframe.common.taskReturnModify,
			content: langData.base.appframe.common.taskReturnModifiedSuccessful,
			okText: langData.base.appframe.common.ok
		})
	}).catch((error) => {

		errorPrompt(langData.base.appframe.common.taskReturnModificationError, error.message)
		closeLoading && closeLoading()
	})
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.taskReturnToSpecifiedAcceptor
 * @param taskId
 */
const doBackTrackAssignee = (taskId, dscTaskKey, comment, assignee, param) => {
	const {callBack, closeLoading} = param
	const params = {
		taskId,
		dscTaskKey,
		comment,
		assignee
	}
	rest.post('/workflow/task/backTrackAssignee', params, undefined,'workflow').then(() => {
		closeLoading && closeLoading()
		callBack && callBack()


		Modal.info({
			title: langData.base.appframe.common.taskReturnModify,
			content: langData.base.appframe.common.taskReturnModifiedSuccessful,
			okText: langData.base.appframe.common.ok
		})
	}).catch((error) => {

		errorPrompt(langData.base.appframe.common.taskReturnModificationError, error.message)
		closeLoading && closeLoading()
	})
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.processBackStep
 * @param taskId
 * @param comment
 * @param param
 */
const doBackToPrev = (taskId, comment, param) => {
	const {callBack, closeLoading} = param;
	const userId=cache.getUser().id;
	const params = {
		taskId,
		comment,
		userId
	}
	rest.post('/workflow/task/backToPrev', params, undefined,'workflow').then(() => {
		closeLoading && closeLoading()
		callBack && callBack()


		Modal.info({
			title: langData.base.appframe.common.processBackStep,
			content: langData.base.appframe.common.processBackStepSuccess,
			okText: langData.base.appframe.common.ok
		})
	}).catch((error) => {

		errorPrompt(langData.base.appframe.common.processStepStepError, error.message)
		closeLoading && closeLoading()
	})
}
/**
 * @param taskId
 * @param comment
 * @param param
 */
//项目作废
const doProjAbolish = (taskId, comment, param) => {
	const {callBack, closeLoading, refresh,openLoading} = param
	let pending = false;
	openModal(<ProjAbolishForm
		comment={comment}
	/>, {
		title: '作废详情',
		width:'800px',
		defaultButton: true,
		onOk: async (modal, component, btn) => {
			if (pending) return;
			pending = true;
			let info = {}
		try {
			 info = await component.onSubmit()

		} catch (e) {
			pending = false
			return
		}
		const userId=cache.getUser().id;
		const params = {
			taskId,
			comment:info.message,
			action:info.action,
			userId
		}
		openLoading&&openLoading()
		rest.post('/workflow/process/abolish', params, undefined,'workflow').then(() => {
		pending = false;
		modal.close()
		closeLoading && closeLoading()
		callBack && callBack()
		Modal.success({
			title: langData.base.appframe.common.processInvalid,
			content: langData.base.appframe.common.invalidSuccess,
			okText: langData.base.appframe.common.ok
		})

		refresh && refresh()
	}).catch((error) => {

		errorPrompt(langData.base.appframe.common.processInvalidError, error.message)
		closeLoading && closeLoading()
	})
	}
	  })
	
}
/**
 * @param taskId
 * @param comment
 * @param param
 */
const doAbolish = (taskId, comment, param) => {
	const {callBack, closeLoading, refresh,openLoading} = param
	let pending = false;
	openModal(<AbolishForm
		comment={comment}
	/>, {
		title: '作废详情',
		width:'600px',
		defaultButton: true,
		onOk: async (modal, component, btn) => {
			if (pending) return;
			pending= true;
		try {
			comment = await component.onSubmit()

		} catch (e) {
			pending = false;
			Message.warn('请输入作废原因!')
			return
		}
		const userId=cache.getUser().id;
		const params = {
			taskId,
			comment,
			userId
		}
		openLoading&&openLoading()
		rest.post('/workflow/process/abolish', params, undefined,'workflow').then(() => {
		pending = false;
		modal.close()
		closeLoading && closeLoading()
		callBack && callBack()
		Modal.success({
			title: langData.base.appframe.common.processInvalid,
			content: langData.base.appframe.common.invalidSuccess,
			okText: langData.base.appframe.common.ok
		})

		refresh && refresh()
	}).catch((error) => {

		errorPrompt(langData.base.appframe.common.processInvalidError, error.message)
		closeLoading && closeLoading()
	})
	}
	  })
	
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.processRejection
 * @param taskId
 * @param comment
 * @param param
 */
const doReject = (taskId, comment,conclusion, param) => {
	const {callBack, closeLoading} = param;
	const userId=cache.getUser().id;
	const params = {
		taskId,
		comment,
		userId,
		action:conclusion
	}
	rest.post('/workflow/process/reject', params, undefined,'workflow').then(() => {
		closeLoading && closeLoading()
		callBack && callBack()


		Modal.info({
			title: langData.base.appframe.common.returnMessage,
			content: langData.base.appframe.common.vetoSuccess,
			okText: langData.base.appframe.common.ok
		})
	}).catch((error) => {

		errorPrompt(langData.base.appframe.common.taskVetoError, error.message)
		closeLoading && closeLoading()
	})
}

/**
  const {langData} =this.props;
 * langData.base.appframe.common.chooseAcceptorModalDialog
 * @param taskDef
 * @param cb
 * @param param
 */
const selectAssigneeModel = (assigneeExpr, cb, param) => {

	if (!assigneeExpr.users || !assigneeExpr.roles) {
		errorPrompt(langData.base.appframe.common.chooseAcceptorList, langData.base.appframe.common.chooseAcceptorListEmpty)
		return
	}
	const users = assigneeExpr.users;
	const roles = assigneeExpr.roles
	if (!roles && users.length === 0 && roles.length === 0) {
		errorPrompt(langData.base.appframe.common.chooseAcceptorList, langData.base.appframe.common.chooseAcceptorListEmpty)
		return
	}
	let title = langData.base.appframe.common.pleaseChooseAcceptor
	if (assigneeExpr.nextTaskName && assigneeExpr.nextTaskName !== '') {
		title = langData.base.appframe.common.pleaseTaskNode + '[' + assigneeExpr.nextTaskName + ']' + langData.base.appframe.common.chooseAcceptor
	}

	const procId = param.record.procId

	param.common.openSubmitDialog({
		dataFormId: 'workflow-WorkflowTaskAssigneeUsers',
		selectionType: 'single',
		params: {
			users: users.length > 0 ? users : '0',
			roles: roles.length > 0 ? roles : '0',
			procId: procId || ''
		}
	}, cb, title)
}

// -------------------------------------------以下是数据库中配置的流程扭转触发的方法------------------------------------------//
// 提交
export const commit = async (param) => {
	const {openLoading, closeLoading} = param

	console.log(param)
	let comment = param.comment
	const taskId = param.record.taskId
	const firstComment = param.record.firstComment
	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		doCommit(param.record.taskId, comment, param)
	}
}

export const relationFlow = async (param) => {
	console.log(param)
	const procId = param.record.procId;
	const {flexTabs} = param;
	const url = 'Common/Workflow/TaskProcess/Common/RelationFow'
	flexTabs.open('相关流程', url, {
		...param,
		procId: procId,
		_tabLeaveConfirm:false
	})
}

export const relationFlowOnMultiple = async (param) => {
	console.log(param)
	const procId = param.record.procId;
	const {flexTabs} = param;
	const url = 'Common/Workflow/TaskProcess/Common/RelationFlowOnMultiple'
	flexTabs.open('相关流程', url, {
		...param,
		procId: procId,
		_tabLeaveConfirm:false
	})
}


export const unClaimTask = async (param) => {
	const userId=cache.getUser().id;
	const {callBack, closeLoading, flexTabs, noRefresh,openLoading,conclusion} = param
	const params = {
		taskId:param.record.taskId,
		userId
	}
	openLoading&&openLoading()
	rest.post(`/workflow/task/unClaimTask/${param.record.taskId}`, undefined,undefined,'workflow').then((data) => {
		closeLoading && closeLoading()
		callBack && callBack()
		Modal.success({
			title: "认领释放",
			content: "认领释放成功",
			okText: langData.base.appframe.common.ok
		})

	}).catch((error) => {
		closeLoading && closeLoading()
		errorPrompt("认领释放失败", error.message)
	})
}

// 系统管理员提交
export const commitForManager = async (param) => {
	const {callBack, openLoading, closeLoading} = param

	const taskId = param.record.taskId
	let comment = param.comment
	const firstComment = param.record.firstComment
	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		if (!comment && firstComment === null) {
			comment = langData.base.appframe.common.agree
			Notify.warn(langData.base.appframe.common.processIsNull, langData.base.appframe.common.processOpinion)
		}
		if (comment === null) {
			Modal.error({
				okText: langData.base.appframe.common.ok,
				title: langData.base.appframe.common.submitFail,
				content: langData.base.appframe.common.pleaseEnterOpinion
			})
			return
		}
		openLoading && openLoading()
		doCommitForManager(param.record.taskId, comment, param)
	}
}

// 提交指定签收人
export const commitAssignee = async (param) => {
	const {openLoading, closeLoading} = param

	const taskId = param.record.taskId
	const procId = param.record.procId
	let comment = param.comment
	const firstComment = param.record.firstComment

	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		if (!comment && firstComment) {
			comment = langData.base.appframe.common.agree
			Notify.warn(langData.base.appframe.common.processIsNull, langData.base.appframe.common.processOpinion)
		}
		if (comment === null) {
			Modal.error({
				okText: langData.base.appframe.common.ok,
				title: langData.base.appframe.common.submitFail,
				content: langData.base.appframe.common.pleaseEnterOpinion
			})
			return
		}
	} else {
		return
	}
	param.comment = comment
	param.record.firstComment = comment

	/**
      const {langData} =this.props;
	 * langData.base.appframe.common.process“提交指定受理人”不适用的场景
      const {langData} =this.props;
	 * 1. langData.base.appframe.common.NextNodeIsEnd
      const {langData} =this.props;
	 * 2. langData.base.appframe.common.NextStageIsParallelTasks
      const {langData} =this.props;
	 * 3. langData.base.appframe.common.NextStageIsMultiInstanceTasks(会签)
      const {langData} =this.props;
	 * 4. langData.base.appframe.common.nextNodeIsJudgmentGateway(参数不存在时,无法解析)
      const {langData} =this.props;*
      5. langData.base.appframe.common.nextNodeIs“退回修改发起节点”则受理人只能是该发起人
      const {langData} =this.props;
	 * 6. langData.base.appframe.common.multiInstanceTasks,只有最后一个任务才能弹出指定受理人选择框
	 */
	openLoading && openLoading()
	rest.get('/workflow/task/commitTaskAssignee/' + taskId,undefined,undefined,'workflow').then((res) => {
		;
		if (res.status === 1) {
			const title = langData.base.appframe.common.specifyTaskAcceptorOperateException
			const content = langData.base.appframe.common.processNodeToTheEndNodeOrCannotResolveTheJudgmentOfTheGateway
			useTaskPoolCommitModal(title, content, taskId, comment, param)
		}
			// else if (res.status === 2) {
			//     let title = langData.base.appframe.common.specifyTaskAcceptorOperateException;
			//     let content = langData.base.appframe.common.ProcessNodeIsParallel;
			//     useTaskPoolCommitModal(title, content, taskId, comment, param);
		// }
		else if (res.status === 6 || res.status === 7) {
			doCommit(taskId, comment, param)
		} else {
			openNextNodeModal(taskId, (modal, data, type) => {
			}, param)
			// selectAssigneeModel(res, (modal, data, type) => {
			//     if (type === 'ok') {
			//         let user = data[0];
			//         if (!user) {
			//             errorPrompt(langData.base.appframe.common.chooseToAcceptTheWrong,langData.base.appframe.common.pleaseChooseAcceptor);
			//             return;
			//         }
			//         modal.close();
			//         /**
			//          const {langData} =this.props;
			//          * langData.base.appframe.common.hereIsWhetherToIncreaseTheConfirmBox
			//          */
			//         openLoading && openLoading();
			//         doCommitAssignee(taskId, comment, user.id, param);
			//     } else {
			//         closeLoading && closeLoading();
			//     }
			//
			//     }, param);
		}
	}).catch((error) => {
		errorPrompt(langData.base.appframe.common.obtain, error.message)
	})
}

// 驳回
export const backOrigin = async (param) => {
	const {callBack, openLoading, closeLoading} = param

	const procInstId = param.record.procInstId
	const taskId = param.record.taskId
	let comment = param.common.getComment();
	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		if (!comment) {
			Modal.error({
				okText: langData.base.appframe.common.ok,
				title: langData.base.appframe.common.operationFailed,
				content: langData.base.appframe.common.pleaseEnterOpinion
			})
			return
		}
		openLoading && openLoading()
		Modal.confirm({
			title: langData.base.appframe.common.processReject,
			content: langData.base.appframe.common.whetherCertainProcessReject,
			cancelText: langData.base.appframe.common.cancel,
			okText: langData.base.appframe.common.ok,
			onOk() {
				doBackOrigin(taskId, comment, param)
			},
			onCancel() {
				const {closeLoading} = param
				closeLoading && closeLoading()
			}
		})
	}
}

// 退回
export const backFront = async (param) => {
	const { callBack, openLoading, closeLoading } = param

	const procInstId = param.record.procId
	const taskId = param.record.taskId
	let comment = param.common.getComment();
	
	const result = await consultBlockStatus({ taskId, closeLoading })
	if (result) {
		openModal(<BackFrontForm
			comment={comment}
			procInstId={procInstId}
			taskId={taskId}
		/>, {
			title: '退回',
			width: '600px',
			defaultButton: true,
			onOk: async (modal, component, btn) => {
				try {
				 let backfrontInfo = await component.onSubmit()
				 console.log(backfrontInfo);
				 let {comment,backfrontType,activityId,conclusion} =backfrontInfo;
				 //逐级退回
				 if(backfrontType===1){
					doBackFront(taskId, activityId, comment, conclusion,param,modal)

				 }else{
					//点对点退回
					doBackTrack(taskId, activityId, comment, conclusion,param,modal);
					// doBackOrigin(taskId, comment, param,modal)
				 }
				} catch (e) {
					console.log(e)
				}


			}

		})
		// param.common.openSubmitDialog({procInstId, taskId}, (modal, data, type) => {
		// 	if (type === 'ok') {
		// 		const dscTask = data[0]
		// 		if (!dscTask) {
		// 			errorPrompt(langData.base.appframe.common.selectReturnNodeError, langData.base.appframe.common.pleaseSelectReturnNode)
		// 			modal.btn.setLoading(false)
		// 		} else {
		// 			modal.close()
		// 			const dscTaskKey = dscTask.activityId
		// 			doBackFront(taskId, dscTaskKey, comment, param)
		// 		}
		// 	} else {
		// 		closeLoading && closeLoading()
		// 	}
		// }, langData.base.appframe.common.returnSelectBox)
	}
}
export const backFrontBySteps = async(param) =>{
	const { callBack, openLoading, closeLoading } = param

	const procInstId = param.record.procId
	const taskId = param.record.taskId
	let comment = param.common.getComment();
	
	const result = await consultBlockStatus({ taskId, closeLoading })
	if (result) {
	openModal(<BackFrontForm
			comment={comment}
			procInstId={procInstId}
			backFrontBySteps={true}
			taskId={taskId}
		/>, {
			title: '退回',
			width: '600px',
			defaultButton: true,
			onOk: async (modal, component, btn) => {
				try {
				 let backfrontInfo = await component.onSubmit()
				 console.log(backfrontInfo);
				 let {comment,backfrontType,activityId,conclusion} =backfrontInfo;
				 //逐级退回
				 if(backfrontType===1){
					doBackFront(taskId, activityId, comment, conclusion,param,modal)

				 }else{
					//点对点退回
					doBackTrack(taskId, activityId, comment, conclusion,param,modal);
					// doBackOrigin(taskId, comment, param,modal)
				 }
				} catch (e) {
					console.log(e)
				}


			}

		})
		
	}
}
// 退回指定受理人
export const backFrontAssignee = async (param) => {
	const {openLoading, closeLoading} = param
	const procInstId = param.record.procInstId
	const taskId = param.record.taskId
	let comment = param.common.getComment();

	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		if (!comment) {
			Modal.error({
				okText: langData.base.appframe.common.ok,
				title: langData.base.appframe.common.submitFail,
				content: langData.base.appframe.common.pleaseEnterOpinion
			})

			return
		}

		openLoading && openLoading()
		param.common.openSubmitDialog({procInstId, taskId}, (modal, data, type) => {
			if (type === 'ok') {
				const dscTask = data[0]
				if (!dscTask) {
					errorPrompt(langData.base.appframe.common.selectReturnNodeError, langData.base.appframe.common.pleaseSelectReturnNode)
					return
				}
				modal.close()
				const dscTaskKey = dscTask.activityId

				rest.get('/workflow/task/backTaskAssignee/' + procInstId + '/' + dscTaskKey,undefined,undefined,'workflow').then(res => {
					selectAssigneeModel(res, (modal, data, type) => {
						if (type === 'ok') {
							const user = data[0]
							if (!user) {
								errorPrompt(langData.base.appframe.common.chooseToAcceptTheWrong, langData.base.appframe.common.pleaseChoosedAcceptor)
								return
							}
							modal.close()
							doBackFrontAssignee(taskId, dscTaskKey, comment, user.id, param)
						} else {
							closeLoading && closeLoading()
						}
					}, param)
				}).catch((error) => {
					errorPrompt(langData.base.appframe.common.obtain, error.message)
				})
			} else {
				closeLoading && closeLoading()
			}
		}, langData.base.appframe.common.pleaseSelectReturnTaskNode)
	}
}


// 退回修改指定受理人
export const backTrackAssignee = async (param) => {
	const {callBack, openLoading, closeLoading} = param

	const taskId = param.record.taskId
	const procInstId = param.record.procInstId
	let comment = param.common.getComment();
	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		if (!comment) {
			Modal.error({
				okText: langData.base.appframe.common.ok,
				title: langData.base.appframe.common.submitFail,
				content: langData.base.appframe.common.pleaseEnterOpinion
			})
			return
		}
		openLoading && openLoading()

		param.common.openSubmitDialog({procInstId, taskId}, (modal, data, type) => {
			if (type === 'ok') {
				const dscTask = data[0]
				if (!dscTask) {
					errorPrompt(langData.base.appframe.common.selectReturnNodeError, langData.base.appframe.common.pleaseSelectReturnNode)
					return
				}
				modal.close()
				const dscTaskKey = dscTask.activityId

				rest.get('/workflow/task/backTaskAssignee/' + procInstId + '/' + dscTaskKey,undefined,undefined,'workflow').then(res => {
					selectAssigneeModel(res, (modal, data, type) => {
						if (type === 'ok') {
							const user = data[0]
							if (!user) {
								errorPrompt(langData.base.appframe.common.chooseToAcceptTheWrong, langData.base.appframe.common.pleaseChoosedAcceptor)
								return
							}
							modal.close()
							doBackTrackAssignee(taskId, dscTaskKey, comment, user.id, param)
						} else {
							closeLoading && closeLoading()
						}
					}, param)
				}).catch((error) => {
					errorPrompt(langData.base.appframe.common.obtain, error.message)
				})
			} else {
				closeLoading && closeLoading()
			}
		}, langData.base.appframe.common.pleaseSelectReturnModifyStage)
	}
}

// 退回上一步
export const backToPrev = async (param) => {
	const {callBack, openLoading, closeLoading} = param

	const taskId = param.record.taskId
	let comment = param.common.getComment();
	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		if (!comment) {
			Modal.error({
				okText: langData.base.appframe.common.ok,
				title: langData.base.appframe.common.operationFailed,
				content: langData.base.appframe.common.pleaseEnterOpinion
			})

			return
		}
		openLoading && openLoading()
		Modal.confirm({
			title: langData.base.appframe.common.processBackStep,
			content: langData.base.appframe.common.whetherDetermineProcessBackStep,
			cancelText: langData.base.appframe.common.cancel,
			okText: langData.base.appframe.common.ok,
			onOk() {
				doBackToPrev(taskId, comment, param)
			},
			onCancel() {
				const {closeLoading} = param
				closeLoading && closeLoading()
			}
		})
	}
}

// 项目退回
export const projectBackTrack = async (param) => {
	const { callBack, openLoading, closeLoading } = param

	const procInstId = param.record.procId
	const taskId = param.record.taskId
	let comment = param.common.getComment();
	
	const result = await consultBlockStatus({ taskId, closeLoading })
	if (result) {
		openModal(<ProjectBackTrackForm
			comment={comment}
			procInstId={procInstId}
			taskId={taskId}
		/>, {
			title: '退回',
			width: '800px',
			defaultButton: true,
			onOk: async (modal, component, btn) => {
				try {
				 let backfrontInfo = await component.onSubmit()
				 console.log(backfrontInfo);
				 let {comment,backfrontType,activityId,conclusion,backReasonType,action} =backfrontInfo;
				 //逐级退回
					if(backfrontType==="backFront"){
					doBackFront(taskId, activityId, comment, action,param,modal,backReasonType)

				 }else{
					//点对点退回
					doBackTrack(taskId, activityId, comment, action,param,modal,backReasonType);
					// doBackOrigin(taskId, comment, param,modal)
				 }
				} catch (e) {
					console.log(e)
				}


			}

		})
	
}
}

// 合同退回
export const contractBackTrack = async (param) => {
	const { callBack, openLoading, closeLoading } = param

	const procInstId = param.record.procId
	const taskId = param.record.taskId
	let comment = param.common.getComment();

	const result = await consultBlockStatus({ taskId, closeLoading })
	if (result) {
		openModal(<ContractBackTrackForm
			comment={comment}
			procInstId={procInstId}
			taskId={taskId}
		/>, {
			title: '退回',
			width: '1280px',
			defaultButton: true,
			onOk: async (modal, component, btn) => {
				try {
					let backfrontInfo = await component.onSubmit()
					console.log(backfrontInfo);
					let {comment,backfrontType,activityId,conclusion,mistakeNumber,action} =backfrontInfo;
					//逐级退回
					if(backfrontType==="backFront"){
						doBackFront(taskId, activityId, comment, action,param,modal,undefined,mistakeNumber)

					}else{
						//点对点退回
						doBackTrack(taskId, activityId, comment, action,param,modal,undefined,mistakeNumber);
						// doBackOrigin(taskId, comment, param,modal)
					}
				} catch (e) {
					console.log(e)
				}


			}

		})

	}
}

export const significantEventsBackTrack = async (param) =>{
	const { callBack, openLoading, closeLoading } = param

	const procInstId = param.record.procId
	const taskId = param.record.taskId
	let comment = param.common.getComment();

	const result = await consultBlockStatus({ taskId, closeLoading })
	if (result) {
		openModal(<SignificantEventsBackTrackForm
			comment={comment}
			procInstId={procInstId}
			taskId={taskId}
		/>, {
			title: '退回',
			width: '800px',
			defaultButton: true,
			onOk: async (modal, component, btn) => {
				try {
					let backfrontInfo = await component.onSubmit()
					console.log(backfrontInfo);
					let {comment,backfrontType,activityId,conclusion,backReasonType,action} =backfrontInfo;
					//逐级退回
					if(backfrontType==="backFront"){
						doBackFront(taskId, activityId, comment,action,param,modal,backReasonType)

					}else{
						//点对点退回
						doBackTrack(taskId, activityId, comment,action,param,modal,backReasonType);
						// doBackOrigin(taskId, comment, param,modal)
					}
				} catch (e) {
					console.log(e)
				}


			}

		})

	}
}
// 作废
export const abolish = async (param) => {
	let comment = param.common?.getComment();
	if(comment==undefined && param.comment){
		comment=param.comment;
	}
	const {callBack, openLoading, closeLoading} = param
	const taskId = param.record.taskId
	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		doAbolish(taskId, comment, param)
	}
}
// 作废
export const projAbolish = async (param) => {
	let comment = param.common?.getComment();
	if(comment==undefined && param.comment){
		comment=param.comment;
	}
	const {callBack, openLoading, closeLoading} = param
	const taskId = param.record.taskId
	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		doProjAbolish(taskId,comment,param)
	}
}

// 转他人处理
export const deliverTo = async (param) => {
	const {callBack, openLoading, closeLoading} = param
	const taskId = param.record.taskId
	let comment = param.common.getComment();
	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
			openModal(<DeliverToForm
				comment={comment}
				taskId={taskId}
			/>, {
				title: '转他人处理',
				width: '600px',
				defaultButton: true,
				onOk: async (modal, component, btn) => {
					try {
					let deliverToInfo = await component.onSubmit()
					openLoading&&openLoading()

					console.log(deliverToInfo);
					const userId=cache.getUser().id;
					const params = {
									taskId,
						            newUserId: deliverToInfo.userId,
									comment:deliverToInfo.comment,
						             userId
								}
								rest.post('/workflow/task/deliverTo', params, undefined,
									'workflow').then(() => {
									Modal.success({
										title: langData.base.appframe.common.tasksToOthers,
										content: langData.base.appframe.common.toOthersSuccessFul,
										okText: langData.base.appframe.common.ok,
										onOk() {
											callBack && callBack()
											modal.close&&modal.close()
											closeLoading&&closeLoading()
										},
										onCancel(){
											callBack && callBack()
											modal.close&&modal.close()
											closeLoading&&closeLoading()
										}
									})
								}).catch((error) => {
									closeLoading&&closeLoading()
									errorPrompt(langData.base.appframe.common.toOthersError, error.message)
								})
					} catch (e) {
						return
					}


				}

			})
	}
}

// 否决
export const reject = async (param) => {
	const {callBack, openLoading, closeLoading} = param

	const taskId = param.record.taskId
	let comment = param.common.getComment();
	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		openModal(<CommentForm
			comment={comment}
			disabled={true}
			conclusion={'disagree'}
		/>, {
			title: '否决',
			width: '600px',
			defaultButton: true,
			onOk: async (modal, component, btn) => {
				try {
					openLoading&& openLoading()
				let info = await component.onSubmit();		
				doReject(taskId, info.comment, 'disagree',param)
				modal.close()
				}catch(e){
					console.log(e);
				}
			}
		})

	}
}

// 查看流程
export const lookWorkflow = (param) => {
	const {flexTabs} = param
	let procDefKey = param.record.procDefKey||param.record.objectKey||param?.workflowTask?.workflowProc?.procDefKey;
	let processor = WorkflowProcessorConfig.find(item=>item.key===procDefKey)?.['processor'];
	let contextPath ='workflow'
	let procInstId = param.record.procInstId || param.record.procId ||param.record.approvalNo
	let procDefId = param.record.procDefId||param?.workflowTask?.workflowProc?.procDefId
	const taskId = param.record.taskId ||param.record.objectNo

	if (procInstId && procDefId) {
		const url = '/diagram-viewer/index.html?processInstanceId=' +
			procInstId + '&processDefinitionId=' + procDefId
		flexTabs.openIframe(langData.base.appframe.common.viewProcessScheduleChart, url,{},contextPath)
	} else if ((!procInstId || !procDefId) && taskId) {
		rest.get('/workflow/query/workflowTask/' + taskId, {}, {
			headers: {
				'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
				'X-Requested-With': 'XMLHttpRequest'
			}
		},'workflow').then((res) => {
			let rst ={}
			if(res.code==='00000000'){
				rst = res.data;
			}else{
				_this.$Message.error(rst.httpMsg)

				return;
			}
			procInstId = rst.procId
			procDefId = rst.workflowProc.procDefId
			if (!procInstId || !procDefId) {
				errorPrompt(langData.base.appframe.common.accessTaskObjectInformationError)
				return
			}
			const url = '/diagram-viewer/index.html?processInstanceId=' +
				procInstId + '&processDefinitionId=' + procDefId
			flexTabs.openIframe(langData.base.appframe.common.viewProcessScheduleChart, url,{},contextPath)
		}).catch((error) => {
			errorPrompt(langData.base.appframe.common.accessTaskObjectInformationError, error.message)
		})
	} else {
		errorPrompt(langData.base.appframe.common.processToCheckConditionOfInformationNotExist)
	}
}

// 查看快照
export const showSnapshot = (param) => {
	const {flexTabs} = param
	const procInstId = param.record.procInstId || param.record.procId
	const url = 'Common/Workflow/workflow/taskProcess/Common/workflow/taskSnapshotList'
	flexTabs.open('流程节点快照信息', url, {
		...param,
		procId: procInstId
	})
}

// 征求他人意见
export const takeAdvice = (param) => {

	const {callBack, openLoading, closeLoading} = param
	const taskId = param.record.taskId
	let comment = param.common.getComment();

	openModal(<TakeAdviceForm
		comment={comment}
		taskId={taskId}
	/>, {
		title: '征求他人意见',
		width: '600px',
		defaultButton: true,
		onOk: async (modal, component, btn) => {
			try {
				openLoading &&openLoading()
			 	let takeAdviceInfo = await component.onSubmit()
				const userId=cache.getUser().id;
				const params = {
					taskId,
					takeAdviceUserIds: takeAdviceInfo.userIds,
					comment:takeAdviceInfo.comment,
					userId
				}

				rest.post('/workflow/task/takeAdvice', params,undefined,'workflow').then(() => {
					modal.close()
					closeLoading && closeLoading()
					Modal.success({
						title: langData.base.appframe.common.askForOthersOpinions,
						content: langData.base.appframe.common.askForOthersOpinionsSuccessful,
						okText: langData.base.appframe.common.ok,
						onOk() {
							callBack && callBack()
						}
					})
				}).catch((error) => {
					errorPrompt(langData.base.appframe.common.theTaskForOthersToMakeMistakes, error.message)
				})

			} catch (e) {
				return
			}
		},
		onCancel() {
			closeLoading && closeLoading()
		}

	})
}

// 征求他人意见-反馈意见
export const feedback = (param) => {
	const {callBack, openLoading, closeLoading} = param;
	let comment = param.common.getComment();
	openModal(
		<CommentForm
		comment={comment}
		conclusionVisible={false}
		/>
	,{
		defaultButton:true,
		width:'600px',
		title:'反馈意见',
		onOk:async(modal,component,btn)=>{
			let info = await component.onSubmit();
			openLoading && openLoading()
			const params = {
				taskId: param.record.taskId,
				comment: info.comment,
				userId:cache.getUser().id
			}
			post('/workflow/task/feedback', params, undefined,'workflow').then(() => {
				closeLoading&& closeLoading()
				modal.close()
				Modal.success({
					title: langData.base.appframe.common.feedback,
					content: langData.base.appframe.common.feedbackOperationSuccessful,
					okText: langData.base.appframe.common.ok,
					onOk() {
						try{
							callBack && callBack()
						}catch(e){

						}
					}
				})
			}).catch((error) => {
				errorPrompt(langData.base.appframe.common.feedbackError, error.message)
			})
		},
		onCancel() {
			closeLoading && closeLoading()
		}
	})

	
}

// 传阅
export const notify = (param) => {

	const {callBack, openLoading, closeLoading} = param
	const taskId = param.record.taskId
	const procDefKey = param.record.procDefKey
	const userId = cache.getUser().id

	let comment = param.common.getComment();

	openModal(<NotifyForm
		comment={comment}
		taskId={taskId}
	/>, {
		title: '传阅',
		width: '600px',
		defaultButton: true,
		onOk: async (modal, component, btn) => {
			try {
				openLoading&&openLoading()
			 let takeAdviceInfo = await component.onSubmit()
				
				let fieldesetsRes = await rest.post(`/dataform/data/list/workflow-WkflResouceList/workflow/taskId=${taskId};procDefKey=${procDefKey};operate=notify/1=1/0-10`,undefined,undefined,'workflow');
				let resourceIds = fieldesetsRes.body.dataList.map(item=>item.resourceId)
				const userId =cache.getUser().id;
				const params = {
					taskId,
					userIds: takeAdviceInfo.userIds,
					comment:takeAdviceInfo.comment,
					resourceIds,
					userId
				}
				rest.post('/workflow/task/notify', params,undefined,'workflow').then(() => {
					modal.close()
					closeLoading&& closeLoading()
					Modal.info({
						title: langData.base.appframe.common.notifyOpinions,
	 						content: langData.base.appframe.common.notifyOpinionsSuccessful,
	 						okText: langData.base.appframe.common.ok,
						onOk() {
							callBack && callBack()
						}
					})
				}).catch((error) => {
					closeLoading&& closeLoading()
					errorPrompt(langData.base.appframe.common.theTaskForOthersToMakeMistakes, error.message)
				})

			} catch (e) {
				return
			}


		}

	})

	// openLoading && openLoading()
	// // dataFormId:目标模板Id
	// param.common.openSubmitDialog({dataFormId: 'workflow-WorkflowUsersList'}, (modal, data, type) => {
	// 	if (type === 'ok') {
	// 		const user = data[0]
	// 		if (!user) {
	// 			errorPrompt(langData.base.appframe.common.chooseToAcceptTheWrong, langData.base.appframe.common.pleaseSelectAcceptorConsulted)
	// 			return
	// 		}
	// 		modal.close()

	// 		const ids = data.map((user) => user.id)
	// 		if (ids.contains(userId)) {
	// 			Modal.error({
	// 				title: langData.base.appframe.common.operationFailed,
	// 				content: '传阅人员不能包含自己！',
	// 				okText: langData.base.appframe.common.ok,
	// 				onOk() {
	// 				}
	// 			})
	// 			return
	// 		}

	// 		param.common.openSubmitDialog({
	// 			dataFormId: 'workflow-WkflResouceList',
	// 			params: {taskId, procDefKey, operate: 'notify'},
	// 			majorKey: 'resourceId'
	// 		}, (modal, data, type) => {
	// 			if (type === 'ok') {
	// 				const resource = data[0]
	// 				if (!resource) {
	// 					errorPrompt(langData.base.appframe.common.chooseToAcceptTheWrong, langData.base.appframe.common.pleaseSelectAcceptorConsulted)
	// 					return
	// 				}
	// 				modal.close()

	// 				const resourceIds = data.map((item) => item.resourceId)
	// 				const params = {
	// 					taskId,
	// 					userIds: ids,
	// 					comment,
	// 					resourceIds
	// 				}

	// 				rest.post('/workflow/task/notify', params).then(() => {
	// 					Modal.info({
	// 						title: langData.base.appframe.common.notifyOpinions,
	// 						content: langData.base.appframe.common.notifyOpinionsSuccessful,
	// 						okText: langData.base.appframe.common.ok,
	// 						onOk() {
	// 							callBack && callBack()
	// 							closeLoading && closeLoading()
	// 						}
	// 					})
	// 				}).catch((error) => {
	// 					errorPrompt(langData.base.appframe.common.notifyToMakeMistakes, error.message)
	// 				})
	// 			} else {
	// 				closeLoading && closeLoading()
	// 			}
	// 		}, langData.base.appframe.common.notifyOpinionsSelectBox)
	// 	} else {
	// 		closeLoading && closeLoading()
	// 	}
	// }, langData.base.appframe.common.notifyOpinionsSelectBox)
}

// 新增节点
export const addUserTask = (param) => {
	const taskId = param.record.taskId
	const procDefKey = param.record.procDefKey
	openModal(<AddUserTaskInfo
		params={{
			taskId,
			procDefKey
		}}
	/>, {
		title: '新增任务信息',
		defaultButton: true,
		onOk: (a, b, c) => {
			b.getTaskInfo((errors, values) => {
				if (errors !== null && errors !== '') {
					c.setLoading(false)
					Message.error(errors)
				} else {
					values.taskId = taskId
					a.close()
					openModal(<CandidateList
						params={values}
					/>, {
						title: '受理人选择',
						defaultButton: true,
						onOk: (x, y, z) => {
							y.getUsers((error, value) => {
								z.setLoading(false)
								if (error !== null) {
									Message.error(error)
								} else {
									values.users = value
									rest.post('/workflow/task/addUserTask', values,undefined,'workflow').then(() => {
										Modal.success({
											title: '新增节点',
											content: '新增节点成功'

										})
									}).catch((error) => {
										errorPrompt('新增节点失败', error.message)
									})
								}
							})
							x.close()
						},
						onCancel(x, y) {
							// closeLoading && closeLoading();
						}
					})
				}
			})
		},
		onCancel(a, b) {
			// closeLoading && closeLoading();
		}
	})
}

export const forardCommit = async (param) => {
	const {openLoading, closeLoading} = param

	const taskId = param.record.taskId
	const procId = param.record.procId
	let comment = param.comment
	const firstComment = param.record.firstComment

	const result = await consultBlockStatus({taskId, closeLoading})
	if (result) {
		if (!comment && firstComment) {
			comment = langData.base.appframe.common.agree
			Notify.warn(langData.base.appframe.common.processIsNull, langData.base.appframe.common.processOpinion)
		}
		if (comment === null) {
			Modal.error({
				okText: langData.base.appframe.common.ok,
				title: langData.base.appframe.common.submitFail,
				content: langData.base.appframe.common.pleaseEnterOpinion
			})
			return
		}
	} else {
		return
	}
	param.comment = comment
	param.record.firstComment = comment
	openForwardNodeModal(taskId, (modal, data, type) => {
	}, param)
}

export const refresh = () => {
	const {refresh} = this.props
	refresh && refresh()
}

export const buttonClick = (but, prop) => {
	let commentMessage = ''
	if (prop.common.getSubRegionComponent('SRSignApplyComment')) {
		commentMessage = prop.common.getSubRegionComponent('SRSignApplyComment').getComment()
	}
	if (prop.common.getSubRegionComponent('SRSignComment')) {
		commentMessage = prop.common.getSubRegionComponent('SRSignComment').getComment()
	}
	let param = prop.properties
	const pa = param.param
	param = {
		...pa,
		comment: commentMessage,
		openLoading: param.openLoading,
		closeLoading: param.closeLoading,
		flexTabs: param.flexTabs,
		common: param.common,
		callBack: () => {
			param.flexTabs.close(pa.__id)
			// refresh(pa.preId);
		}
	}
	but.action.includes('=>') ? eval(but.action)() : eval(but.action)
}

const openNextNodeModal = (taskId, cb, param) => {
	const {callBack, closeLoading} = param
	openModal(<NextNodeInfoList
		params={{
			taskId,
			comment: param.comment
		}}
	/>, {
		title: '下一节点信息',
		defaultButton: true,
		onOk: (a, b, c) => {
			b.confirm((errors, values) => {

				if (errors === '') {
					Modal.success({
						title: langData.base.appframe.common.taskSubmit,
						content: langData.base.appframe.common.taskSubmitSuccessful,
						okText: langData.base.appframe.common.ok
					})
					a.close()
					closeLoading && closeLoading()
					callBack && callBack()
				} else {
					Modal.error({
						title: langData.base.appframe.common.submitFail,
						content: errors
					})
					c.setLoading(false)
					closeLoading && closeLoading()
				}
			})
		},
		onCancel(a, b) {
			closeLoading && closeLoading()
		}
	})
}

const openNextGateWayNodeModal = (taskId, cb, param) => {
	const {callBack, closeLoading, nodeList} = param
	openModal(<NextGateWayNodeList
		params={{
			taskId,
			comment: param.comment,
			nodeList
		}}
	/>, {
		title: '包含网关路线选择',
		defaultButton: true,
		onOk: (a, b, c) => {
			b.confirm((errors, values) => {

				if (errors === '') {
					Modal.success({
						title: langData.base.appframe.common.taskSubmit,
						content: langData.base.appframe.common.taskSubmitSuccessful,
						okText: langData.base.appframe.common.ok
					})
					a.close()
					closeLoading && closeLoading()
					callBack && callBack()
				} else {
					Modal.error({
						title: langData.base.appframe.common.submitFail,
						content: errors
					})
					c.setLoading(false)
					closeLoading && closeLoading()
				}
			})
		},
		onCancel(a, b) {
			closeLoading && closeLoading()
		}
	})
}

const openForwardNodeModal = (taskId, cb, param) => {
	const {callBack, closeLoading} = param
	openModal(<ForwardNodeInfoList
		params={{
			taskId,
			comment: param.comment
		}}
	/>, {
		title: '流程节点信息',
		defaultButton: true,
		onOk: (a, b, c) => {
			b.confirm((errors, values) => {

				if (errors === '') {
					Modal.success({
						title: langData.base.appframe.common.taskSubmit,
						content: langData.base.appframe.common.taskSubmitSuccessful,
						okText: langData.base.appframe.common.ok
					})
					a.close()
					closeLoading && closeLoading()
					callBack && callBack()
				} else {
					Modal.error({
						title: langData.base.appframe.common.submitFail,
						content: errors
					})
					c.setLoading(false)
					closeLoading && closeLoading()
				}
			})
		},
		onCancel(a, b) {
			closeLoading && closeLoading()
		}
	})
}


export const viewedNotify = (param) => {
	const {callBack, openLoading, closeLoading} = param;
	post(`/workflow/task/viewSolicit/${param.record.taskId}/${cache.getUser().id}`, undefined, undefined, 'workflow').then(() => {
		Modal.success({
			title: "传阅查看",
			content: "传阅查看完成",
			okText: langData.base.appframe.common.ok,
		})
		closeLoading && closeLoading();
		callBack && callBack()

	}).catch((error) => {

	})

}


export const notifyComment = (param) => {
	const {callBack, openLoading, closeLoading} = param;
	let comment =param.comment;
	openModal(
		<CommentForm
			comment={comment}
			conclusionVisible={false}
		/>
		,{
			defaultButton:true,
			width:'600px',
			title:'填写意见',
			onOk:async(modal,component,btn)=>{
				let info = await component.onSubmit();
				openLoading && openLoading()
				const params = {
					taskId: param.record.taskId,
					comment: info.comment,
					userId:cache.getUser().id
				}
				post('/workflow/task/notifyComment', params, undefined,'workflow').then(() => {
					closeLoading&& closeLoading()
					modal.close()
					Modal.success({
						title: "传阅查看",
						content: "传阅查看完成",
						okText: langData.base.appframe.common.ok,
						onOk() {
							try{
								callBack && callBack()
							}catch(e){

							}
						}
					})
				}).catch((error) => {
					errorPrompt(langData.base.appframe.common.feedbackError, error.message)
				})
			},
			onCancel() {
				closeLoading && closeLoading()
			}
		})


}







const openBackActivityModal = (taskId, cb, param) => {
	const {callBack, closeLoading} = param
	openModal(<SelectBackActivitys
		params={{
			taskId,
			comment: param.comment
		}}
	/>, {
		title: '退回信息设置',
		defaultButton: true,
		onOk: (a, b, c) => {
			b.confirm((errors, values) => {

				if (errors === '') {
					Modal.info({
						title: langData.base.appframe.common.taskReturn,
						content: langData.base.appframe.common.taskReturnSuccessful,
						okText: langData.base.appframe.common.ok
					})
					a.close()
					closeLoading && closeLoading()
					callBack && callBack()
				} else {
					Modal.error({
						title: langData.base.appframe.common.taskReturnError,
						content: errors
					})
					closeLoading && closeLoading()
				}
			})
		},
		onCancel(a, b) {
			closeLoading && closeLoading()
			// a.close();
		}
	})
}

export const getValueByKey = (key) => {
	switch (key) {
		case 'dueDiligenceAndDecisionFlow':
			return 'DueDiligenceProcessor'
		case 'ivstPlanEstablishment':
			return 'EstablishmentProcessor'
	}
}

export const printWorkflow = (but, filter = []) => {
	const filterColumns = filter.concat(['buttonComponent', 'operation'])
	const {printId, openLoading, closeLoading, component} = but
	if (!printId) {
		Modal.error({
			title: '操作失败',
			content: `printWorkflow中：but.printId为${printId}`
		})
		return
	}
	openLoading && openLoading('正在加载打印页面，请耐心等待...')
	const printDom = document.createElement('div')
	document.body.appendChild(printDom)
	const dataReady = false
	const renderReady = false
	const validateReady = () => {
		if (dataReady && renderReady) {
			closeLoading && closeLoading()
			setTimeout(() => {
				closeLoading && closeLoading()
				const contentBody = `#workflow-container-content-body-${but.printId} .ant-collapse`;
				const contentHeader = `#workflow-container-content-header-${but.printId}`;
				// const def = $.Deferred()
				// def.always(() => {
				//   document.body.removeChild(printDom)
				// })
				// $(contentBody).print({
				//   addGlobalStyles: true,
				//   globalStyles: true,
				//   mediaPrint: true,
				//   stylesheet: null,
				//   rejectWindow: false,
				//   noPrintSelector: '.no-print',
				//   iframe: true,
				//   prepend: $(contentHeader),
				//   doctype: '<!doctype html>',
				//   deferred: def
				// })
				printJS({
					printable: contentBody,
					type: 'html',
					header: contentHeader, // 将内容作为页眉打印
					documentTitle: 'Print Document', // 打印文档的标题
					honorMarginPadding: true, // 尊重页面的边距和填充
					style: '', // 额外的样式表
					scanStyles: false, // 是否扫描附加的样式表
					targetStyle: '', // 应用于打印内容的样式
					font: '', // 自定义字体
					showModal: false, // 是否显示打印对话框
					onLoadingStart: null, // 加载开始时的回调函数
					onLoadingEnd: null, // 加载结束时的回调函数
					onPrintDialogClose: function () {
						// 打印对话框关闭时的回调
						document.body.removeChild(printDom);
					},
					onError: function () {
						// 打印出错时的回调
						document.body.removeChild(printDom);
					},
				})
			}, 750)
		}
	}
	// todo print
	//  ReactDom.render(printCompose(component.render('print'), filterColumns, () => {
	//      dataReady = true;
	//      validateReady();
	//  }), printDom, () => {
	//      renderReady = true;
	//      validateReady();
	//  });
}
