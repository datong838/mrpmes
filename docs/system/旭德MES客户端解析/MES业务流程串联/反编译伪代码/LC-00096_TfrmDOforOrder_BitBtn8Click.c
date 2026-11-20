
void BitBtn8Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  undefined4 uVar3;
  int *in_FS_OFFSET;
  undefined1 uVar4;
  undefined1 *puVar5;
  undefined *puStack_24;
  undefined *puStack_20;
  undefined1 *puStack_1c;
  undefined1 auStack_14 [8];
  undefined1 auStack_c [4];
  undefined4 uStack_8;
  
  puStack_1c = &stack0xfffffffc;
  uStack_8 = 0;
  puStack_20 = &UNK_007704a0;
  puStack_24 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_24;
  puVar5 = auStack_14;
  cVar2 = FUN_005a4464(*(undefined4 *)PTR_DAT_00a7db7c,param_1 + 0x584,&uStack_8,puVar5,auStack_c);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x470),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x478) + 200))(*(int **)(param_1 + 0x478),1);
    uVar3 = FUN_00544b30(*(undefined4 *)(*(int *)(param_1 + 0x358) + 0x2e4),0xe);
    FUN_00544a00(uVar3,0);
    uVar3 = FUN_00544b30(*(undefined4 *)(*(int *)(param_1 + 0x358) + 0x2e4),0xf);
    FUN_00544a00(uVar3,0);
    uVar3 = FUN_00544b30(*(undefined4 *)(*(int *)(param_1 + 0x358) + 0x2e4),0x10);
    FUN_00544a00(uVar3,0);
    FUN_00544b30(*(undefined4 *)(*(int *)(param_1 + 0x358) + 0x2e4),0x11);
    uVar4 = 1;
    FUN_00544a00();
    FUN_00404c90(*(undefined4 *)(param_1 + 0x584),*(undefined4 *)(*(int *)PTR_DAT_00a7df00 + 0x654))
    ;
    if ((bool)uVar4) {
      uVar3 = FUN_00544b30(*(undefined4 *)(*(int *)(param_1 + 0x358) + 0x2e4),0xe);
      FUN_00544a00(uVar3,1);
      uVar3 = FUN_00544b30(*(undefined4 *)(*(int *)(param_1 + 0x358) + 0x2e4),0xf);
      FUN_00544a00(uVar3,1);
      uVar3 = FUN_00544b30(*(undefined4 *)(*(int *)(param_1 + 0x358) + 0x2e4),0x10);
      FUN_00544a00(uVar3,1);
      uVar3 = FUN_00544b30(*(undefined4 *)(*(int *)(param_1 + 0x358) + 0x2e4),0x11);
      FUN_00544a00(uVar3,1);
    }
  }
  puVar1 = puStack_24;
  *in_FS_OFFSET = (int)puVar5;
  puStack_24 = &UNK_007704a7;
  FUN_00404894(&uStack_8,puVar5,puVar1);
  return;
}

