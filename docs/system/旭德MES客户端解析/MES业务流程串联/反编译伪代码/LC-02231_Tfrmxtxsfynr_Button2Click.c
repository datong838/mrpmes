
void Button2Click(int param_1)

{
  undefined1 *puVar1;
  int iVar2;
  int iVar3;
  undefined4 *in_FS_OFFSET;
  undefined1 uVar4;
  undefined4 uVar5;
  undefined4 uStack_34;
  undefined *puStack_30;
  undefined1 *puStack_2c;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_2c = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  puStack_30 = &UNK_006e94b1;
  uStack_34 = *in_FS_OFFSET;
  *in_FS_OFFSET = &uStack_34;
  iVar3 = *(int *)(*(int *)(param_1 + 0x368) + 0x24c) + -1;
  uVar4 = iVar3 == 0;
  if (0 < iVar3) {
    iVar2 = 1;
    puStack_2c = &stack0xfffffffc;
    do {
      FUN_0051c9b8(*(undefined4 *)(param_1 + 0x368),1,iVar2,&uStack_c);
      FUN_004095b4(uStack_c,&uStack_8);
      uVar5 = uStack_8;
      FUN_0051c9b8(*(undefined4 *)(param_1 + 0x340),0xd,
                   *(undefined4 *)(*(int *)(param_1 + 0x340) + 0x22c),&uStack_14);
      FUN_004095b4(uStack_14,&uStack_10);
      FUN_00404c90(uVar5,uStack_10);
      if ((bool)uVar4) {
        FUN_0051c9b8(*(undefined4 *)(param_1 + 0x368),2,iVar2,&uStack_1c);
        FUN_004095b4(uStack_1c,&uStack_18);
        FUN_0051ca38(*(int *)(param_1 + 0x340),0xb,
                     *(undefined4 *)(*(int *)(param_1 + 0x340) + 0x22c),uStack_18);
        break;
      }
      iVar2 = iVar2 + 1;
      iVar3 = iVar3 + -1;
      uVar4 = iVar3 == 0;
    } while (!(bool)uVar4);
  }
  puVar1 = puStack_2c;
  *in_FS_OFFSET = uStack_34;
  puStack_2c = &UNK_006e94b8;
  puStack_30 = &UNK_006e94b0;
  FUN_004048b8(&uStack_1c,6,puVar1);
  return;
}

