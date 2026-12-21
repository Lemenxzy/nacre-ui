Nacre UI

解压整个归档，然后在本目录运行以下命令。浏览器会打开文档站。
Extract the whole archive and run the following command in this directory.
It opens the documentation site in your browser.

    python3 preview.py

Windows 用户可运行 / On Windows you can use

    py preview.py

需要 Python 3.7 或以上。运行时仅监听本机，Ctrl+C 结束。
Requires Python 3.7 or later. The preview listens on loopback. Press Ctrl+C to stop it.
在同一地址升级时，可将新归档覆盖解压到原目录。已打开的标签页仍能加载旧版文件名对应的样式和脚本。
To update at the same address, extract the new archive over the existing directory. Open tabs can still load their original styles and scripts.
也可以把 site/ 的内容放到有项目成员访问控制的 HTTPS 站点根目录。
The site/ folder can also be served at the root of an HTTPS site restricted to project members.
