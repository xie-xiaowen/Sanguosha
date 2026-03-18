import { _decorator, Component, Label, Button, Node, Color } from 'cc';
import { RescueCardData } from '../Config/RescueCardConfig';
import { PlayerData } from '../Core/PlayerData';
const { ccclass, property } = _decorator;

@ccclass('ShopItemView')
export class ShopItemView extends Component {
    @property(Label) nameLabel: Label = null!;
    @property(Label) priceLabel: Label = null!;
    @property(Button) buyButton: Button = null!;

    private _data: RescueCardData = null!;
    private _buyCallback: Function = null!;

    // 初始化显示内容
    public init(data: any, onBuy: Function) {
        this._data = data;
        this._buyCallback = onBuy;

        this.nameLabel.string = data.name;
        this.priceLabel.string = `${data.price} 金`;
        
        // 如果是道具，可以改变一下描述文字的颜色或者图标
        if (data.type) { 
            this.nameLabel.color = new Color(0, 255, 0); // 道具显示绿色名
        }
        
        // 如果钱不够，按钮变灰
        this.updateBuyButtonState();
    }

    public updateBuyButtonState() {
        const canAfford = PlayerData.instance.gold >= this._data.price;
        this.buyButton.interactable = canAfford;
    }

    public onBuyClicked() {
        if (this._buyCallback) {
            this._buyCallback(this._data, this.node);
        } else {
            console.error("ShopItemView 未初始化或 _buyCallback 为空！");
        }
    }
}