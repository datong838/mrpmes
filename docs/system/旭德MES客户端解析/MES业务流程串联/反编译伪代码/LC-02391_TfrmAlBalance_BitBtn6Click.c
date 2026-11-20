
void BitBtn6Click(int param_1)

{
  char cVar1;
  uint uVar2;
  int *in_FS_OFFSET;
  undefined4 *puVar3;
  undefined *puVar4;
  int iStack_30;
  undefined *puStack_2c;
  undefined1 *puStack_28;
  undefined4 uStack_20;
  undefined4 uStack_1c;
  undefined4 uStack_18;
  undefined4 uStack_14;
  undefined4 uStack_10;
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_28 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  uStack_10 = 0;
  uStack_14 = 0;
  uStack_18 = 0;
  uStack_1c = 0;
  uStack_20 = 0;
  puStack_2c = &UNK_00a25f01;
  iStack_30 = *in_FS_OFFSET;
  *in_FS_OFFSET = (int)&iStack_30;
  puVar4 = &UNK_00a25f18;
  puVar3 = &uStack_10;
  cVar1 = FUN_008e938c(*(undefined4 *)PTR_DAT_00a7d738,&uStack_8,param_1 + 0x368,puVar3,&uStack_c);
  if (cVar1 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x324),uStack_8);
    (**(code **)(**(int **)(param_1 + 800) + 200))(*(int **)(param_1 + 800),1);
    cVar1 = FUN_004bee18(*(undefined4 *)(param_1 + 0x330));
    if (cVar1 != '\0') {
      uVar2 = (uint)UNK_00a25f1c;
      FUN_00405aa8(&uStack_20,*(undefined4 *)(param_1 + 0x368));
      (**(code **)(**(int **)(param_1 + 0x330) + 0x240))
                (*(int **)(param_1 + 0x330),&UNK_00a25f28,&uStack_20,uVar2);
    }
  }
  *in_FS_OFFSET = (int)puVar3;
  FUN_00405b6c(&uStack_20,puVar3,puVar4,&UNK_00a25f08);
  FUN_004048b8(&uStack_10,3);
  return;
}

