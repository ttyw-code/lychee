import * as vscode from 'vscode';

export class ComboManager {
    private _statusBarItem: vscode.StatusBarItem;
    private _currentCombo: number = 0;
    private _timer: NodeJS.Timeout | undefined;
    private _comboTimeout: number = 2000; // 2秒无输入则重置

    constructor() {
        // 创建状态栏项目，显示在右侧
        console.log("ComboManager initialized.");
        this._statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        this._statusBarItem.command = 'lychee.resetCombo'; // 点击重置（可选）
        
        // 立即设置文本并显示，确保可见
        this._statusBarItem.text = "$(flame) Combo Ready";
        this._statusBarItem.show();
        
        console.log("Status bar item created and shown.");
    }

    public activate(context: vscode.ExtensionContext) {
        context.subscriptions.push(this._statusBarItem);

        // 监听文档变化事件
        vscode.workspace.onDidChangeTextDocument(event => {
            this.onDidChangeTextDocument(event);
        }, null, context.subscriptions);
        
        // 注册一个重置命令（可选）
        let disposable = vscode.commands.registerCommand('lychee.resetCombo', () => {
            console.log("Combo reset by user.");
            this.resetCombo();
        });
        context.subscriptions.push(disposable);
    }

    public deactivate() {
        if (this._timer) {
            clearTimeout(this._timer);
        }
        this._statusBarItem.dispose();
    }

    private way(){
        console.log("This is a placeholder method.");
        vscode.workspace.textDocuments.forEach(doc => {
            console.log(`Open document: ${doc.fileName}`);
        });
    }

    private onDidChangeTextDocument(event: vscode.TextDocumentChangeEvent) {
        // 简单的过滤：如果没有内容变化（例如只是保存），则忽略
        if (event.contentChanges.length === 0) {
            return;
        }
        
        console.log('Typing detected! Changes:', event.contentChanges.length); // Debug log

        // 如果计时器存在，说明还在连击时间内，清除旧计时器
        if (this._timer) {
            clearTimeout(this._timer);
        }

        // 增加连击数
        this._currentCombo++;
        this.updateStatusBar();

        // 设置新的超时计时器
        this._timer = setTimeout(() => {
            this.resetCombo();
        }, this._comboTimeout);
    }

    private updateStatusBar() {
        if (this._currentCombo > 0) {
            // 使用 Codicons 图标 $(flame)
            this._statusBarItem.text = `$(flame) Combo: ${this._currentCombo}`;
            this._statusBarItem.show();
            
            // 简单的视觉反馈：根据连击数改变颜色
            if (this._currentCombo > 50) {
                this._statusBarItem.color = '#FF0000'; // 红色 - 火热
                this._statusBarItem.tooltip = "Unstoppable!";
            } else if (this._currentCombo > 20) {
                this._statusBarItem.color = '#FFA500'; // 橙色 - 升温
                this._statusBarItem.tooltip = "Heating up!";
            } else {
                this._statusBarItem.color = undefined; // 默认颜色
                this._statusBarItem.tooltip = "Keep going!";
            }
        } else {
            this._statusBarItem.hide();
        }
    }

    private resetCombo() {
        this._currentCombo = 0;
        this.updateStatusBar();
    }
}
