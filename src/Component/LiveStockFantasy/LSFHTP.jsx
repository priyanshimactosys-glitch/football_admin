import React, {Component, lazy, Suspense } from 'react';
import { Modal } from 'react-bootstrap';
import  { AL } from "../../helper/AppLabels";
import { _Map } from '../../Utilities/Utilities';
import Images from '../../components/images';
import LazyImage from 'LazyImage';
const ReactSlickSlider = lazy(() => import('../CustomComponent/ReactSlickSlider'));
const LSFRules = lazy(() => import('./LSFRules'));
class LSFHTP extends Component {
    constructor(props, context) {
        super(props, context);
        this.state = {
            showRules: false,
            mShow: this.props.mShow,
            lData: [
                {
                    title: AL.SP_STOCK_HTP1,
                    step_txt: AL.STEP + ' 1',
                    img: Images.STOCK_PREDICT_HTP1,
                    step_desc: [
                        AL.SP_STOCK_STEP_D11,
                        AL.SP_STOCK_STEP_D12,
                        AL.SP_STOCK_STEP_D13,
                        AL.SP_STOCK_STEP_D14
                    ]
                },
                {
                    title: AL.SP_STOCK_HTP2,
                    step_txt: AL.STEP + ' 2',
                    img: Images.STOCK_PREDICT_HTP2,
                    step_desc: [
                        AL.SP_STOCK_STEP_D21
                    ]
                },
                {
                    title: AL.SP_STOCK_HTP3,
                    step_txt: AL.STEP + ' 3',
                    img: Images.STOCK_PREDICT_HTP3,
                    step_desc: [
                        AL.SP_STOCK_STEP_D31,
                        AL.SP_STOCK_STEP_D32,
                        AL.SP_STOCK_STEP_D33
                    ]
                }
            ],
            slideIndexCrt: 0,
            slideIndexNxt: 0,
            updateCount: 0
        };

    }

    gotoRules = () => {
        this.setState({ showRules: true, mShow: false })
    }

    renderItem = (item) => {
        return (
            <div className="section-HTP">
                <div className="top-HTP-sec">
                    <h2>{AL.How_to_Play} {AL.STOCK_PREDICT}?</h2>
                    <div className="img-sec">
                        <LazyImage src={item.img} alt="" />
                    </div>
                </div>
                <div className="HTP-step-sec">
                    <div className="step-ct">{item.step_txt}</div>
                    <div className="HTP-step-heading">{item.title}</div>
                    <div className="HTP-step-desc">
                        {
                            item.step_desc.length > 1 ?
                                <ul>
                                    {_Map(item.step_desc, (data, idx) => {
                                        return (
                                            <li> <span></span> {data}</li>
                                        )
                                    })}
                                </ul>
                                :
                                <div className="single-step-desc">
                                    {
                                        item.step_desc[0]
                                    }
                                </div>
                        }
                    </div>
                </div>
            </div>
        )
    }

    render() {

        const { mHide, stockSetting } = this.props;
        const { lData } = this.state;
        var settings = {
            touchThreshold: 10,
            infinite: false,
            slidesToScroll: 1,
            slidesToShow: 1,
            variableWidth: false,
            initialSlide: 0,
            dots: true,
            centerMode: false,
            className: "center", afterChange: () =>
                this.setState(state => ({ updateCount: state.updateCount + 1 })),
            beforeChange: (current, next) => this.setState({ slideIndexCrt: current, slideIndexNxt: next }, () => {
                
            })

        };
        return (
                    <React.Fragment>
                        <Modal
                            show={this.state.mShow}
                            onHide={mHide}
                            bsSize="large"
                            dialogClassName="stock-htp-modal stock-htp-modal-new"
                            className="stock-f"
                        >
                            <Modal.Body onClick={mHide}>
                                <a href className="modal-close" onClick={mHide}>
                                    <i className="icon-close"></i>
                                </a>
                                <div onClick={(e) => e.stopPropagation()} className={"c-view"}>
                                    <Suspense fallback={<div />} ><ReactSlickSlider settings={settings}>
                                        {
                                            _Map(lData, (item, idx) => {
                                                return <>
                                                    {this.renderItem(item)}
                                                    <div className="btm-rules-sec">
                                                        <span> {AL.SEE_STOCK_FANTASY} <a href onClick={() => this.setState({ showRules: true, mShow: false })}>{AL.SCORING_RULES}</a></span>
                                                    </div>
                                                </>
                                            })
                                        }
                                    </ReactSlickSlider></Suspense>
                                </div>
                            </Modal.Body>
                        </Modal>
                        {this.state.showRules &&
                            <LSFRules mShow={this.state.showRules} mHide={() => this.setState({ showRules: false }, () => {
                                mHide()
                            })} stockSetting={stockSetting} />
                        }
                    </React.Fragment>
        );
    }
}

export default LSFHTP;