import React, { Suspense } from "react";
import { Modal } from "react-bootstrap";
import  { AppLabels } from "../../helper/AppLabels";
import { _Map } from "../../Utilities/Utilities";
import Images from "../../components/images";
import Slider from "react-slick";
import LazyImage from "LazyImage";

export default class PFHTP extends React.Component {
  constructor(props, context) {
    super(props, context);
    this.state = {
      showRules: false,
      mShow: this.props.mShow,
      sliderData : [
        {
          img: Images.PICKS_FANTASY_IMG_1 ,
          heading: AppLabels.PICKS_FANTASY,
          status: 1,
          text: AppLabels.PICKS_FANTASY_DETAILS_1,
        },
        {
          img: Images.PICKS_FANTASY_IMG_2,
          heading: AppLabels.SELECT_A_FIXTURE,
          status: 2,
          text: AppLabels.PICKS_FANTASY_DETAILS_2,
        },
        {
          img: Images.PICKS_FANTASY_IMG_3,
          heading: AppLabels.CREATE_PICKSS,
          status: 3,
          text: AppLabels.PICKS_FANTASY_DETAILS_3,
        },
        {
          img: Images.PICKS_FANTASY_IMG_4,
          heading: AppLabels.SELECT_BOOSTERS,
          status: 4,
          text: AppLabels.PICKS_FANTASY_DETAILS_4,
        },
        {
          img: Images.PICKS_FANTASY_IMG_5,
          heading: AppLabels.MY_CONTEST_PICKS,
          status: 5,
          text: AppLabels.PICKS_FANTASY_DETAILS_5,
        },
        {
          img: Images.PICKS_FANTASY_IMG_6,
          heading: AppLabels.WHERE_YOU_STAND_PICKS,
          status: 6,
          text: AppLabels.PICKS_FANTASY_DETAILS_6,
        }
      ]
    };
  }
  state = { index: 0 };
  next = () => {
    this.slider.slickNext();
  };
  previous = () => {
    this.slider.slickPrev();
  };

   beforeChange = (prev, next) => {
    this.setState({ index: next });
  };

 
  renderItem = (item) => {
    return (
      <>
        <div className="how_to_play_view">
          <div className="How_header_text" >
          {AppLabels.HOW_TO_PLAY_PICKS_FANTASY}
          </div>
          <div className="bottom_text">
            <div className="text_heading_bottom">{item.heading}</div>
            <div className="text_detai_bottom">{item.text}</div>
          </div>
          <div className="How_play_img">
            <LazyImage src={item.img} alt="" />
          </div>

        </div>
      </>
    );
  };

  render() {
    const index = this.state.index;
    const { mHide, isResponsive } = this.props;
    const { sliderData } = this.state;
    const settings = {
        dots: false,
        infinite: false,
        speed: 500,
        slidesToShow: 1,
        slidesToScroll: 1,
        beforeChange :this.beforeChange
      };

    return (
            <Modal
              show={this.state.mShow}
              onHide={mHide}
              bsSize="large"
            dialogClassName="ui-htwop-modal"
              className="stock-f"
              bsClass={`${isResponsive ? 'responsive-modal' : 'moduleft-modal'} modal`}
            >
              <Modal.Body>
                <a href className="modal-close" onClick={mHide}>
                  <i className="icon-close" style={{ color: "#212121" }}></i>
                </a>

                <div onClick={(e) => e.stopPropagation()} className={"c-view"}>
                  <Suspense fallback={<div />}>
                    <Slider ref={(c) => (this.slider = c)} {...settings}>
                      {_Map(sliderData, (item, idx) => {
                        return (
                            this.renderItem(item)
                        );
                      })}
                    </Slider>
                    <div className="htwoplay-slider-bttm">
                              <div className="slider-number">
                                <span className="htwoplay-number">
                                {(index || 0) + 1}
                                </span>
                                /6
                              </div>
                              <div className="htwoplay-buttons-group">
                                <button
                                  type="button"
                                  className="htp-button-prev"
                                  disabled={(index || 0) === 0}
                                  onClick={this.previous}
                                >
                                  <i className="icon-double-arrow"></i>
                                </button>

                                <button
                                  type="button"
                                  className="htp-button-next"
                                  disabled={index === 5}
                                  onClick={this.next}
                                >
                                  <i className="icon-double-arrow"></i>
                                </button>
                              </div>
                            </div>
                          
                  </Suspense>
                </div>
              </Modal.Body>
            </Modal>
    );
  }
}
