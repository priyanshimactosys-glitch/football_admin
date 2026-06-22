import React, { Component } from 'react';
import { Form, FormGroup, Label ,Modal} from 'react-bootstrap';
import _ from 'lodash';
import  { AppLabels } from "../../helper/AppLabels";
import { Utilities } from '../../Utilities/Utilities';
import ls from 'local-storage';

class CheckoutForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      complete: false,
      mToken: '',
      isSubmited: false,
      cardNum:'',
      subscriptionId:'',
      groupConfig:false,
      profileDetail: ls.get('profile') || '',
    };
  }

    componentDidMount(){
      this.setState({subscriptionId:this.props.subscriptionId})
    }
    componentWillReceiveProps(nextProps){
        if(this.state.subscriptionId!=nextProps.subscriptionId){
          this.setState({subscriptionId:nextProps.subscriptionId})
        }
    }

  handleClick = (ev) => 
  {
      if (this.state.isSubmited) {
        return;
    }

   
      this.setState({isSubmited: true}, () => {
          this.handleSubmit(ev)          
      });
   
  }
  handleSubmit = (ev) => {
    const {profileDetail} = this.state;
    ev.preventDefault();
    let user_name = profileDetail.user_name ? profileDetail.user_name:profileDetail.user_unique_id 
    this.props.stripe.createToken({ type: 'card', name: user_name}).then(({ token }) => {
      if (token === undefined) {
        this.setState({isSubmited: false})
        Utilities.showToast("Please try again with valid card details")

      }
      else {
        this.props.getTokenToValidate(token)
      }
    });
  };
  
  render() {
    const {
      showStripePG,
      hideStripePG,
    } = this.props
    if (this.state.complete) return <h1>Purchase Complete</h1>;

    return (
      <Modal show={showStripePG} onHide={() => hideStripePG()} bsSize="medium" dialogClassName="stripe-pg-modal" className="center-modal">

        <Modal.Header closeButton>
          <div style={{ color: '#000000', fontSize: '16px', textAlign: "center" }}>{AppLabels.PAYABLE_AMOUNT + " " + Utilities.getMasterData().currency_code + this.props.amount}</div>
        </Modal.Header>
        <div>
          <Modal.Body>
            <div className="row">
              <div className="col-sm-12 col-sm-offset-3">
                <div className="checkout_container">
                  <div className="checkout_container checkoutbox_container">
                    <div className="form-payment" style={{ marginTop: '10px', marginBottom: '10px' }}>
                      <Form id="create-course-form">
                        <FormGroup>
                          <Label>{AppLabels.CARD_DETAILS}</Label>
                          <div className="form-control">
                            <CardElement hidePostalCode={true} onReady={(element) => this._element = element} />
                          </div>
                        </FormGroup>
                        <FormGroup>
                          <Label for="custEmail">{AppLabels.PAY_SECURLY}</Label>

                        </FormGroup>

                      </Form>


                    </div>






                    <IbanElement className='card_item' style={{ base: { fontSize: '18px' } }} />


                    <div style={{ marginTop: 10 }} disabled={this.state.isSubmited}
                      className={'btn btn-primary btn-block btn-lg ' + ((this.state.isSubmited) ? 'disabled' : '')}
                      onClick={(ev) => {
                        this.handleClick(ev)
                      }

                      }>{AppLabels.PAY_NOW}</div>
                  </div>
                </div>



              </div>
            </div>
          </Modal.Body>

        </div>
      </Modal>
    );
  } 
}

export default injectStripe(CheckoutForm);