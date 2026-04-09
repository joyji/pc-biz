
let nodeEnv = process.env.NODE_ENV
import {defaultContext,afterGateway,custGateway,midGateway,prodGateway,preGateway,configGateway,workflowGateway,envCurrent} from './profile.json'
const serviceContext =(router)=>{
            let route = (router||window.location.hash?.split('?')[0].substring(2)?.split('/')[0]).toLowerCase();
            let context = ''
            if(nodeEnv==='development'){
                switch(route){
                    case 'after':{                      
                        context = afterGateway?`${envCurrent}/biz-lease-after`:`after`;
                        break;
                    }
                    case 'cust':{
                        context = custGateway?`${envCurrent}/biz-lease-cust`:`cust`;
                        break;
                    }
                    case 'mid':{
                        context = midGateway?`${envCurrent}/biz-mlease-mid`:`mid`;
                        break;
                    }
                    case 'prod':{
                        context = prodGateway?`${envCurrent}/biz-lease-prod`:`prod`;
                        break;
                    }
                    case 'pre':{
                        context = preGateway?`${envCurrent}/biz-mlease-pre`:`pre`;
                        break;
                    }
                    case 'config':{
                        context = configGateway?`${envCurrent}/biz-lease-config`:`config`;
                        break;
                    }
                    case 'workflow':{
                        context = workflowGateway?`${envCurrent}/base-workflow`:`workflow`;
                        break;
                    }
                    default:{
                        context = serviceContext(defaultContext);
                    }
                }
            }
            if(nodeEnv==='production'){
                let {path} = process.env.INJECT         
                switch(route){
                    case 'after':{
                        context = `${path}/biz-lease-after`;
                        break;
                    }
                    case 'cust':{
                        context = `${path}/biz-lease-cust`;
                        break;
                    }
                    case 'mid':{
                        context = `${path}/biz-mlease-mid`;
                        break;
                    }
                    case 'prod':{
                        context = `${path}/biz-lease-prod`;
                        break;
                    }
                    case 'pre':{
                        context = `${path}/biz-mlease-pre`;
                        break;
                    }
                    case 'workflow':{
                        context = `${path}/base-workflow`;
                        break;
                    }
                    default:{
                        context = `${path}/biz-lease-config`;
                    }
                }
            }
            return context
}
export default serviceContext;