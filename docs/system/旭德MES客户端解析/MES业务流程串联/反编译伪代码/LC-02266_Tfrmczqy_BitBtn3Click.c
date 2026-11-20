
void FUN_005eed10(int param_1)

{
  undefined4 uVar1;
  undefined1 *puVar2;
  int iVar3;
  undefined1 *unaff_EBX;
  undefined4 unaff_ESI;
  undefined4 *in_FS_OFFSET;
  undefined4 local_50;
  undefined4 local_4c;
  undefined1 *local_48;
  undefined1 *local_44;
  undefined1 *local_40;
  undefined1 *local_3c;
  undefined1 *local_38;
  int local_34;
  undefined1 *local_30;
  undefined1 *local_2c;
  undefined1 *local_28;
  undefined4 local_24;
  undefined1 *local_20;
  undefined1 *local_1c;
  int local_10;
  undefined4 local_c;
  int local_8;
  
  local_1c = &stack0xfffffffc;
  local_10 = 9;
  do {
    local_8 = 0;
    local_10 = local_10 + -1;
  } while (local_10 != 0);
  local_20 = &LAB_005eef60;
  local_24 = *in_FS_OFFSET;
  *in_FS_OFFSET = &local_24;
  local_28 = (undefined1 *)0x5eed3d;
  iVar3 = FUN_0048f358(*(undefined4 *)(param_1 + 0x304));
  if (iVar3 != 0) {
    local_28 = (undefined1 *)0x5eed56;
    iVar3 = FUN_0048dd2c(*(undefined4 *)(*(int *)(param_1 + 0x304) + 0x26c));
    if (1 < iVar3) {
      local_28 = (undefined1 *)0x5eed6a;
      FUN_0048f358(*(undefined4 *)(param_1 + 0x304));
      local_28 = (undefined1 *)0x5eed6f;
      iVar3 = FUN_0048d90c();
      if (iVar3 != 0) {
        local_28 = (undefined1 *)0x5eed85;
        FUN_00451a88(*(undefined4 *)(param_1 + 0x30c),&local_c);
        local_28 = (undefined1 *)0x5eed90;
        FUN_004095b4(local_c,&local_8);
        if (local_8 != 0) {
          local_28 = (undefined1 *)0x5eedaa;
          (**(code **)(**(int **)(param_1 + 0x40c) + 200))(*(int **)(param_1 + 0x40c),1);
          local_28 = &LAB_005eef78;
          local_2c = (undefined1 *)0x5eedbd;
          FUN_00451a88(*(undefined4 *)(param_1 + 0x410),&stack0xffffffe8);
          local_2c = (undefined1 *)0x5eedc8;
          FUN_004095b4(unaff_ESI,&stack0xffffffec);
          local_30 = &LAB_005eef78;
          local_34 = 0x5eeddd;
          local_2c = unaff_EBX;
          FUN_00404c0c(&local_10,3);
          local_34 = local_10;
          local_38 = &LAB_005eef78;
          local_3c = (undefined1 *)0x5eedf4;
          FUN_00451a88(*(undefined4 *)(param_1 + 0x30c),&local_28);
          local_3c = (undefined1 *)0x5eedff;
          FUN_004095b4(local_28,&local_24);
          local_3c = (undefined1 *)0x5eee0a;
          FUN_004096bc(local_24,&local_20);
          local_3c = local_20;
          local_40 = &LAB_005eef78;
          local_44 = (undefined1 *)0x5eee1f;
          FUN_00404c0c(&local_1c,3);
          puVar2 = local_28;
          local_28 = (undefined1 *)0x5eee28;
          iVar3 = FUN_00404e88(local_1c,puVar2);
          if (iVar3 < 1) {
            local_28 = (undefined1 *)0x5eee3e;
            FUN_00451a88(*(undefined4 *)(param_1 + 0x410),&local_30);
            local_28 = (undefined1 *)0x5eee49;
            FUN_004095b4(local_30,&local_2c);
            if (local_2c == (undefined1 *)0x0) {
              local_28 = (undefined1 *)0x5eee5d;
              FUN_00451a88(*(undefined4 *)(param_1 + 0x30c),&local_3c);
              local_28 = (undefined1 *)0x5eee68;
              FUN_004095b4(local_3c,&local_38);
              local_28 = (undefined1 *)0x5eee73;
              FUN_004096bc(local_38,&local_34);
              local_28 = (undefined1 *)0x5eee81;
              FUN_00451ab8(*(undefined4 *)(param_1 + 0x410),local_34);
            }
            else {
              uVar1 = *(undefined4 *)(param_1 + 0x410);
              local_28 = (undefined1 *)0x5eee93;
              FUN_00451a88(uVar1,&local_44);
              local_28 = local_44;
              local_2c = &LAB_005eef78;
              local_30 = (undefined1 *)0x5eeea9;
              FUN_00451a88(*(undefined4 *)(param_1 + 0x30c),&local_50);
              local_30 = (undefined1 *)0x5eeeb4;
              FUN_004095b4(local_50,&local_4c);
              local_30 = (undefined1 *)0x5eeebf;
              FUN_004096bc(local_4c,&local_48);
              local_30 = local_48;
              local_34 = 0x5eeecf;
              FUN_00404c0c(&local_40,3);
              local_28 = (undefined1 *)0x5eeed9;
              FUN_00451ab8(uVar1,local_40);
            }
          }
        }
      }
    }
  }
  puVar2 = local_1c;
  *in_FS_OFFSET = local_24;
  local_1c = &LAB_005eef6a;
  local_20 = (undefined1 *)0x5eeeee;
  FUN_00404894(&local_50,local_24,puVar2);
  local_20 = (undefined1 *)0x5eeefb;
  FUN_004048b8(&local_4c,2);
  local_20 = (undefined1 *)0x5eef08;
  FUN_004048b8(&local_44,3);
  local_20 = (undefined1 *)0x5eef15;
  FUN_004048b8(&local_38,2);
  local_20 = (undefined1 *)0x5eef1d;
  FUN_00404894(&local_30);
  local_20 = (undefined1 *)0x5eef25;
  FUN_00404894(&local_2c);
  local_20 = (undefined1 *)0x5eef2d;
  FUN_00404894(&local_28);
  local_20 = (undefined1 *)0x5eef3a;
  FUN_004048b8(&local_24,3);
  local_20 = (undefined1 *)0x5eef42;
  FUN_00404894(&stack0xffffffe8);
  local_20 = (undefined1 *)0x5eef4f;
  FUN_004048b8(&stack0xffffffec,2);
  local_20 = (undefined1 *)0x5eef57;
  FUN_00404894(&local_c);
  local_20 = (undefined1 *)0x5eef5f;
  FUN_00404894(&local_8);
  return;
}

