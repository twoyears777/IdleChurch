#!/bin/sh
# Release-Tags setzen (D1 aus der Aufräum-Analyse, 03.12.2026). Einmal auf dem eigenen Rechner im Repo ausführen:
#   sh werkzeuge/tags-setzen.sh
# Aus der Cloud-Sitzung lässt der Proxy keine Tags zu. Mehrfach ausführbar (vorhandene Tags werden übersprungen).
set -e
git fetch origin --tags
git rev-parse -q --verify refs/tags/release-0.1.0 >/dev/null || git tag -a release-0.1.0 -m "Release 0.1.0" 492decc4af1b1552b6debaee77c293849a4b1518
git rev-parse -q --verify refs/tags/release-0.2.0 >/dev/null || git tag -a release-0.2.0 -m "Release 0.2.0" 5567e879bbf883625b9a1014d723a44fcd1b58b6
git rev-parse -q --verify refs/tags/release-0.3.0 >/dev/null || git tag -a release-0.3.0 -m "Release 0.3.0" 5d858796c221803d874fba5b170f5713cdf9ca8a
git rev-parse -q --verify refs/tags/release-0.4.0 >/dev/null || git tag -a release-0.4.0 -m "Release 0.4.0" 77646d079564b3982dc0f50fb94e5ebd77f19eeb
git rev-parse -q --verify refs/tags/release-0.5.0 >/dev/null || git tag -a release-0.5.0 -m "Release 0.5.0" 9ef55607a97232636c0d4464c547946e913dcc60
git rev-parse -q --verify refs/tags/release-0.6.0 >/dev/null || git tag -a release-0.6.0 -m "Release 0.6.0" 3a6b4dfee3f4bda10c099d7b033f8f9a6739b789
git rev-parse -q --verify refs/tags/release-0.7.0 >/dev/null || git tag -a release-0.7.0 -m "Release 0.7.0" 6e811c4e8b883f06c70cd6d52a559f6b28656492
git rev-parse -q --verify refs/tags/release-0.8.0 >/dev/null || git tag -a release-0.8.0 -m "Release 0.8.0" a47131c37fcb26c390c3843462cfab15280e4467
git rev-parse -q --verify refs/tags/release-0.9.0 >/dev/null || git tag -a release-0.9.0 -m "Release 0.9.0" 33c4a71678455d481c353a40976c09ea79b65f5c
git rev-parse -q --verify refs/tags/release-0.10.0 >/dev/null || git tag -a release-0.10.0 -m "Release 0.10.0" 1b74499e0a65cfa31839ddf2cbe9df6ef336fc51
git rev-parse -q --verify refs/tags/release-0.11.0 >/dev/null || git tag -a release-0.11.0 -m "Release 0.11.0" 788d6516cf71d08f277f6c2f9875523821777ddc
git rev-parse -q --verify refs/tags/release-0.12.0 >/dev/null || git tag -a release-0.12.0 -m "Release 0.12.0" 68538d0f1c37d01e0084a3cc328fabe39df095c1
git rev-parse -q --verify refs/tags/release-0.13.0 >/dev/null || git tag -a release-0.13.0 -m "Release 0.13.0" edd4b6b5bdff30c9f206201e8a5c402b83643e1d
git rev-parse -q --verify refs/tags/release-0.14.0 >/dev/null || git tag -a release-0.14.0 -m "Release 0.14.0" de5b93c8773963e3858ab6c96acb2cb3e5941e7c
git rev-parse -q --verify refs/tags/release-0.15.0 >/dev/null || git tag -a release-0.15.0 -m "Release 0.15.0" 046ccda6a415ebe93a8d18d8ef62f213a3d00130
git rev-parse -q --verify refs/tags/release-0.15.1 >/dev/null || git tag -a release-0.15.1 -m "Release 0.15.1" f53d678d24744b2c44b7b6d6cf886dda85b2980b
git rev-parse -q --verify refs/tags/release-0.16.0 >/dev/null || git tag -a release-0.16.0 -m "Release 0.16.0" 8b37c8f15bfbbf0625e91aca91f2dd01157e2b46
git rev-parse -q --verify refs/tags/release-0.16.1 >/dev/null || git tag -a release-0.16.1 -m "Release 0.16.1" 8026fb4240d8bd20f16dc694502359d2dcbcbcfb
git rev-parse -q --verify refs/tags/release-0.17.0 >/dev/null || git tag -a release-0.17.0 -m "Release 0.17.0" ee8f99724697862bc1a4f0d7e55246ee8bf657c2
git rev-parse -q --verify refs/tags/release-0.18.0 >/dev/null || git tag -a release-0.18.0 -m "Release 0.18.0" 43cf7fc5fa18eb1217d5dc8dce2b5dbc0b528381
git rev-parse -q --verify refs/tags/release-0.18.1 >/dev/null || git tag -a release-0.18.1 -m "Release 0.18.1" f0e6d0c8a88c9d5a42bbd8f00bd1a2ff4d7ddc05
git rev-parse -q --verify refs/tags/release-0.19.0 >/dev/null || git tag -a release-0.19.0 -m "Release 0.19.0" dd2ef7693de7065f74cea4838922d8c269c523b3
git rev-parse -q --verify refs/tags/release-0.19.1 >/dev/null || git tag -a release-0.19.1 -m "Release 0.19.1" 3c8c39dbf178b6b3d0787d5839ab8241a11ed864
git rev-parse -q --verify refs/tags/release-0.19.2 >/dev/null || git tag -a release-0.19.2 -m "Release 0.19.2" afd9e28c50cb4f9c01b85b7bf7d1fb06a22f0e25
git rev-parse -q --verify refs/tags/release-0.19.3 >/dev/null || git tag -a release-0.19.3 -m "Release 0.19.3" 96366ba3e06ca714c4d3912f8c8a248b2d3bd850
git rev-parse -q --verify refs/tags/release-0.19.4 >/dev/null || git tag -a release-0.19.4 -m "Release 0.19.4" b17550d00ad8ebd6213b4c66917312b222920efe
git rev-parse -q --verify refs/tags/release-0.20.0 >/dev/null || git tag -a release-0.20.0 -m "Release 0.20.0" e2e71ee6c4d9d8f4f7e295c9db378108cf285fc8
git rev-parse -q --verify refs/tags/release-0.21.0 >/dev/null || git tag -a release-0.21.0 -m "Release 0.21.0" 1e3fc89da7bef90edcabfb9c1dda97efedf08dcd
git rev-parse -q --verify refs/tags/release-0.21.1 >/dev/null || git tag -a release-0.21.1 -m "Release 0.21.1" 268488d9b48fc826b82beaf12be69806f3123c3d
git rev-parse -q --verify refs/tags/release-0.22.0 >/dev/null || git tag -a release-0.22.0 -m "Release 0.22.0" 7481e77d890bfd0aee307e48f080199d1be8059e
git rev-parse -q --verify refs/tags/release-0.22.1 >/dev/null || git tag -a release-0.22.1 -m "Release 0.22.1" 131d4b188360a934dcac7dc06a84b4090bb71f41
git rev-parse -q --verify refs/tags/release-0.23.0 >/dev/null || git tag -a release-0.23.0 -m "Release 0.23.0" 4d8c39bd742b0c20950e1fa2617bb0f0775fb4d6
git rev-parse -q --verify refs/tags/release-0.23.1 >/dev/null || git tag -a release-0.23.1 -m "Release 0.23.1" 6472b1efc0eb8a021d5af954afe0f290cb2beec2
git rev-parse -q --verify refs/tags/release-0.24.0 >/dev/null || git tag -a release-0.24.0 -m "Release 0.24.0" 7de878a6c774c994e53a7a0efbdbfbb87d7cb329
git rev-parse -q --verify refs/tags/release-0.24.1 >/dev/null || git tag -a release-0.24.1 -m "Release 0.24.1" 8f23bcbd4d57442d9a4a8ed2f302f181fbe7900b
git rev-parse -q --verify refs/tags/release-0.25.0 >/dev/null || git tag -a release-0.25.0 -m "Release 0.25.0" 4d34a6f4ffe69ff741ce835d214b45af4eee0750
git rev-parse -q --verify refs/tags/release-0.26.0 >/dev/null || git tag -a release-0.26.0 -m "Release 0.26.0" 0c06da073bdddbd19f52568ed621d0f38fbfa956
git rev-parse -q --verify refs/tags/release-0.26.1 >/dev/null || git tag -a release-0.26.1 -m "Release 0.26.1" 42acab587afbf0836cd42fa6e93d631051e844fc
git rev-parse -q --verify refs/tags/release-0.27.0 >/dev/null || git tag -a release-0.27.0 -m "Release 0.27.0" 42d94d4976a3da7df9353fa91f3fd0f993300936
git rev-parse -q --verify refs/tags/release-0.27.1 >/dev/null || git tag -a release-0.27.1 -m "Release 0.27.1" b8b9edfc2787fe9ac8387a72f5d6006cef92b8d2
git rev-parse -q --verify refs/tags/release-0.28.0 >/dev/null || git tag -a release-0.28.0 -m "Release 0.28.0" df7c998441795123f2298e568edbbdca0143abcc
git rev-parse -q --verify refs/tags/release-0.29.0 >/dev/null || git tag -a release-0.29.0 -m "Release 0.29.0" c8555561bb6f053fe0a5001226acad7cf2141952
git rev-parse -q --verify refs/tags/release-0.30.0 >/dev/null || git tag -a release-0.30.0 -m "Release 0.30.0" 4c61750658f3ad6b58d6f680248028483a959623
git rev-parse -q --verify refs/tags/release-0.30.1 >/dev/null || git tag -a release-0.30.1 -m "Release 0.30.1" 7bee4b638150265ae9f1ba008d8a1fd6f0ba1b2b
git rev-parse -q --verify refs/tags/release-0.31.0 >/dev/null || git tag -a release-0.31.0 -m "Release 0.31.0" 6e2ea3fa3558899bc28b43cb2312e96d89e1e6d6
git rev-parse -q --verify refs/tags/release-0.32.0 >/dev/null || git tag -a release-0.32.0 -m "Release 0.32.0" 37b2158ab16405b96a7020ec898e6e21c9ff0928
git rev-parse -q --verify refs/tags/release-0.33.0 >/dev/null || git tag -a release-0.33.0 -m "Release 0.33.0" 50b2241da37698505326905b1832049191d83a98
git rev-parse -q --verify refs/tags/release-0.34.0 >/dev/null || git tag -a release-0.34.0 -m "Release 0.34.0" 0c0f3fd43a3e0e3a2da8666cb0a20fee5fe5bf45
git rev-parse -q --verify refs/tags/release-0.35.0 >/dev/null || git tag -a release-0.35.0 -m "Release 0.35.0" c65a754e8698482212c9be44add6807888b490fa
git rev-parse -q --verify refs/tags/release-0.35.1 >/dev/null || git tag -a release-0.35.1 -m "Release 0.35.1" 621da881b646ed6c95c4dbb8e2447fbf21107b11
git rev-parse -q --verify refs/tags/release-0.35.2 >/dev/null || git tag -a release-0.35.2 -m "Release 0.35.2" 2a1b0db17dbf0d149b2c41f44cf23ca7729eefca
git push origin --tags
